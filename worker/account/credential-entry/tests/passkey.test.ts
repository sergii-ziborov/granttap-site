// @vitest-environment node
import { describe, expect, it } from "vitest";
import { AccountAuth, tokenHash } from "../../auth";
import { D1AccountStore } from "../../d1-store";
import { entryFixture, passkeys } from "./fixture";

type Ceremony = { ceremonyId: string; options: { user: { name: string } } };

describe("a passkey added to an automatic account", () => {
  it("is added to the account of a full session instead of creating an account", async () => {
    const f = await entryFixture();
    const pc = await f.automaticPhone();
    const options = await (await f.passkey("registration/options", undefined, { authorization: `Bearer ${pc.phone}` }))
      .json() as Ceremony;
    expect(options.options.user.name).toBe(`GrantTap ${pc.accountId.slice(0, 8)}`);
    expect(f.sqlite.sqlite.prepare("SELECT kind,account_id FROM ceremonies WHERE id=?").get(options.ceremonyId))
      .toEqual({ kind: "add-passkey", account_id: pc.accountId });
    const verified = await f.passkey("registration/verify", { ceremonyId: options.ceremonyId,
      response: { id: "phone-passkey" } });
    expect(verified.status).toBe(200);
    const body = await verified.json() as { accountId: string; token: string };
    expect(body.accountId).toBe(pc.accountId);
    expect(await f.auth.canManageCredentials(body.token)).toBe(true);
    expect(f.count("SELECT COUNT(*) AS count FROM accounts")).toBe(1);
    expect(f.count("SELECT COUNT(*) AS count FROM passkeys WHERE account_id=?", pc.accountId)).toBe(1);
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId, automatic: false });
    // The phone's earlier session stays in the same account, but delegated: it never presented the passkey.
    expect(await f.auth.accountForToken(pc.phone)).toBe(pc.accountId);
    expect(await f.auth.canManageCredentials(pc.phone)).toBe(false);
    const me = await f.native("me", undefined, { method: "GET", token: body.token });
    expect(await me.json()).toEqual({ accountId: pc.accountId, automatic: false });
  });

  it("creates a new account as before for any other session or none", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const delegated = (await f.redeem(await f.grant(owner.machineToken))).body.token as string;
    for (const token of [undefined, owner.phone, delegated, "A".repeat(43)]) {
      const options = await (await f.passkey("registration/options", undefined,
        token ? { authorization: `Bearer ${token}` } : {})).json() as Ceremony;
      const ceremony = f.sqlite.sqlite.prepare("SELECT kind,account_id FROM ceremonies WHERE id=?")
        .get(options.ceremonyId) as { kind: string; account_id: string };
      expect(ceremony.kind).toBe("registration");
      expect(ceremony.account_id).not.toBe(owner.accountId);
    }
  });

  it("is refused once the account has a credential, and is never confused with creating an account", async () => {
    const f = await entryFixture();
    const pc = await f.automaticPhone();
    expect(await f.auth.addPasskeyOptions((await f.credentialed()).accountId)).toBeNull();
    const late = await f.auth.addPasskeyOptions(pc.accountId);
    f.sqlite.sqlite.prepare("INSERT INTO account_password_credentials(account_id,login,password_hash,updated_at) VALUES(?,?,?,?)")
      .run(pc.accountId, "late.fixture", "x", 0);
    expect((await f.passkey("registration/verify", { ceremonyId: late!.ceremonyId, response: { id: "late" } })).status)
      .toBe(401);
    expect(f.count("SELECT COUNT(*) AS count FROM passkeys WHERE account_id=?", pc.accountId)).toBe(0);
    const other = await f.automaticPhone("Other");
    const adding = await f.auth.addPasskeyOptions(other.accountId);
    expect(await f.auth.completeRegistration(adding!.ceremonyId, { id: "wrong" }, undefined, pc.accountId)).toBeNull();
    const creating = await f.auth.registrationOptions();
    const accounts = f.count("SELECT COUNT(*) AS count FROM accounts");
    expect(await f.auth.completeRegistration(creating.ceremonyId, { id: "new" }, undefined, other.accountId)).toBeNull();
    expect(f.count("SELECT COUNT(*) AS count FROM accounts")).toBe(accounts);
    expect(f.count("SELECT COUNT(*) AS count FROM passkeys WHERE id IN ('wrong','new')")).toBe(0);
  });

  it("is dropped with its account when that account is merged away first", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    // A computer alone in its automatic account: a signed-in phone's scan merges the whole account away.
    const pc = await f.computer();
    const adding = await f.auth.addPasskeyOptions(pc.accountId);
    expect((await f.redeem(await f.grant(pc.machineToken), owner.phone)).body.outcome).toBe("computer_joined");
    expect(await f.auth.completeRegistration(adding!.ceremonyId, { id: "orphan" })).toBeNull();
    expect(f.count("SELECT COUNT(*) AS count FROM passkeys WHERE id='orphan'")).toBe(0);
  });

  it("is not available from a store that cannot add passkeys, tell automatic accounts or merge", async () => {
    const f = await entryFixture();
    const pc = await f.automaticPhone();
    const without = (...methods: string[]) => {
      const store = new D1AccountStore(f.db);
      for (const method of methods) Object.defineProperty(store, method, { value: undefined });
      return new AccountAuth(store, passkeys);
    };
    const noPasskeys = without("addPasskey");
    const adding = await noPasskeys.addPasskeyOptions(pc.accountId);
    expect(await noPasskeys.completeRegistration(adding!.ceremonyId, { id: "nowhere" })).toBeNull();
    const older = without("automatic", "mergeAutomatic");
    expect(await older.isAutomatic(pc.accountId)).toBe(false);
    expect(await older.mergeCurrentSession(pc.phone, (await f.credentialed()).accountId)).toBe(false);
    expect(await f.auth.accountForToken(pc.phone)).toBe(pc.accountId);
  });
});

describe("signing in with a passkey while holding an automatic account's session", () => {
  it("merges the automatic account into the passkey's account and ends the old session", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const pc = await f.automaticPhone();
    const response = await f.signInWithPasskey(owner.accountId, pc.phone);
    const body = await response.json() as Record<string, unknown>;
    expect(body).toMatchObject({ accountId: owner.accountId, merged: true });
    expect(await f.auth.canManageCredentials(body.token as string)).toBe(true);
    expect(await f.auth.accountForToken(pc.phone)).toBeNull();
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: owner.accountId, automatic: false });
    expect(f.count("SELECT COUNT(*) AS count FROM accounts WHERE id=?", pc.accountId)).toBe(0);
  });

  it("answers a browser with the cookie only and still reports the merge", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const pc = await f.automaticPhone();
    const options = await f.auth.authenticationOptions();
    const response = await f.passkey("authentication/verify", { ceremonyId: options.ceremonyId,
      response: { id: `passkey-${owner.accountId}` } }, { origin: "https://granttap.com",
      "x-granttap-current-session": pc.phone });
    expect(await response.json()).toEqual({ accountId: owner.accountId, merged: true });
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
  });

  it("merges nothing for a credentialed, delegated, same or unknown current session", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed(), other = await f.credentialed();
    const pc = await f.computer();
    const delegated = (await f.redeem(await f.grant(pc.machineToken))).body.token as string;
    // The joined session is full while the computer's account is automatic; this one is made delegated.
    f.sqlite.sqlite.prepare("UPDATE account_session_details SET delegated=1 WHERE session_hash=?").run(tokenHash(delegated));
    for (const current of [other.phone, delegated, owner.phone, "A".repeat(43), undefined]) {
      const body = await (await f.signInWithPasskey(owner.accountId, current)).json() as Record<string, unknown>;
      expect(body.merged).toBeUndefined();
      expect(body.accountId).toBe(owner.accountId);
    }
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId, automatic: true });
    expect(await f.auth.accountForToken(other.phone)).toBe(other.accountId);
  });
});
