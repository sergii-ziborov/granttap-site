// @vitest-environment node
import { describe, expect, it } from "vitest";
import { handleConnectApi } from "../../../connect-api";
import { entryFixture, PASSWORD } from "./fixture";

const NOT_AUTOMATIC = "This computer's account already has a passkey or password. Sign in with it instead.";

describe("a first passkey or login for the connect page computer's automatic account", () => {
  it("creates a passkey for an automatic account that holds only this computer, which keeps its machine and token", async () => {
    const f = await entryFixture();
    const pc = await f.computer();
    const row = f.row(pc.machineId);
    const options = await f.page("add-passkey-options", row, {});
    expect(options.status).toBe(200);
    const ceremonyId = options.body.ceremonyId as string;
    expect(f.sqlite.sqlite.prepare("SELECT kind,account_id FROM ceremonies WHERE id=?").get(ceremonyId))
      .toEqual({ kind: "add-passkey", account_id: pc.accountId });
    const added = await f.page("add-passkey", row, { ceremonyId, response: { id: "computer-passkey" } });
    expect(added).toMatchObject({ status: 200, body: { ok: true, decision: "passkey", outcome: "added" },
      row: { decision: "passkey", accountId: pc.accountId, machineId: pc.machineId } });
    expect(added.row?.machineToken).toBeUndefined();
    expect(await f.auth.accountForToken(added.token!)).toBe(pc.accountId);
    expect(f.count("SELECT COUNT(*) AS count FROM passkeys WHERE id='computer-passkey' AND account_id=?", pc.accountId))
      .toBe(1);
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId, automatic: false });
    expect(await f.auth.canManageCredentials(added.token!)).toBe(true);
  });

  it("never gives a first credential from a computer whose automatic account holds a phone, computers or a purchase",
    async () => {
      const f = await entryFixture();
      const shared = { status: 409, body: { code: "account_has_devices", error: "This computer's account also holds "
        + "your phone, other computers or a subscription. Add a passkey or login in GrantTap on your phone, or sign in "
        + "above to move only this computer." } };
      const bought = await f.computer("Bought on");
      f.sqlite.sqlite.prepare(`INSERT INTO account_subscriptions(original_id,account_id,transaction_id,product_id,
        seat_limit,purchase_date,signed_date,expires_at) VALUES('apple',?,'t','p',2,0,0,0)`).run(bought.accountId);
      const home = await f.automaticPhone("Home PC"), laptop = await f.computer("Laptop");
      expect((await f.redeem(await f.grant(laptop.machineToken), home.phone)).body.outcome).toBe("computer_joined");
      for (const machineId of [home.machineId, laptop.machineId, bought.machineId]) {
        const row = f.row(machineId);
        expect(await f.page("add-passkey-options", row, {})).toEqual(shared);
        expect(await f.page("add-passkey", row, { ceremonyId: f.id(), response: { id: "taken-over" } })).toEqual(shared);
        expect(await f.page("add-password", row, { login: "taken.fixture", password: PASSWORD })).toEqual(shared);
      }
      expect(f.count("SELECT COUNT(*) AS count FROM passkeys")).toBe(0);
      expect(f.count("SELECT COUNT(*) AS count FROM account_password_credentials")).toBe(0);
      expect(f.count("SELECT COUNT(*) AS count FROM ceremonies")).toBe(0);
      // The owner's phone keeps the account's only full session and adds the passkey itself.
      expect(await f.auth.canManageCredentials(home.phone)).toBe(true);
      expect(await f.machines.identity(home.machineToken)).toMatchObject({ accountId: home.accountId, automatic: true });
    });

  it("accepts only an add-passkey ceremony of this computer's account", async () => {
    const f = await entryFixture();
    const pc = await f.computer(), other = await f.computer("Other");
    const row = f.row(pc.machineId);
    const creating = await f.auth.registrationOptions();
    const accounts = f.count("SELECT COUNT(*) AS count FROM accounts");
    expect((await f.page("add-passkey", row, { ceremonyId: creating.ceremonyId, response: { id: "new" } })).status).toBe(401);
    const foreign = await f.auth.addPasskeyOptions(other.accountId);
    expect((await f.page("add-passkey", row, { ceremonyId: foreign!.ceremonyId, response: { id: "foreign" } })).status)
      .toBe(401);
    expect(f.count("SELECT COUNT(*) AS count FROM accounts")).toBe(accounts);
    expect(f.count("SELECT COUNT(*) AS count FROM passkeys")).toBe(0);
    expect((await f.page("add-passkey", row, { ceremonyId: "bad" })).status).toBe(400);
  });

  it("sets a login and password on an automatic account that holds only this computer", async () => {
    const f = await entryFixture();
    const pc = await f.computer();
    const row = f.row(pc.machineId);
    expect((await f.page("add-password", row, { login: "pc.fixture", password: "too short" })).status).toBe(400);
    const added = await f.page("add-password", row, { login: "PC.fixture", password: PASSWORD });
    expect(added).toMatchObject({ status: 200, body: { outcome: "added" },
      row: { decision: "passkey", accountId: pc.accountId, machineId: pc.machineId } });
    expect(await f.auth.canManageCredentials(added.token!)).toBe(true);
    expect((await f.native("password/sign-in", { login: "pc.fixture", password: PASSWORD })).status).toBe(200);
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ automatic: false });
  });

  it("is refused for a computer in an account with a credential, in no account, or with a taken login", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    await f.passwordAccount("taken.fixture");
    for (const action of ["add-passkey-options", "add-password", "add-passkey"] as const) {
      for (const row of [f.row(owner.machineId), f.row()]) {
        const body = action === "add-password" ? { login: `${action}.fixture`, password: PASSWORD }
          : action === "add-passkey" ? { ceremonyId: f.id(), response: { id: "x" } } : {};
        expect(await f.page(action, row, body)).toEqual({ status: 409, body: { error: NOT_AUTOMATIC } });
      }
    }
    const pc = await f.computer();
    expect(await f.page("add-password", f.row(pc.machineId), { login: "taken.fixture", password: PASSWORD }))
      .toEqual({ status: 409, body: { error: "This login is unavailable. If it is yours, sign in with it instead." } });
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ automatic: true });
  });

  it("limits passkey ceremonies per address and logins per login", async () => {
    const f = await entryFixture();
    const pc = await f.computer();
    const row = f.row(pc.machineId);
    for (let attempt = 0; attempt < 30; attempt++) expect((await f.page("add-passkey-options", row, {})).status).toBe(200);
    expect((await f.page("add-passkey-options", row, {})).status).toBe(429);
    expect((await f.page("add-passkey-options", row, {}, { "x-real-ip": "192.0.2.1" })).status).toBe(200);
    for (let attempt = 0; attempt < 12; attempt++) {
      await f.page("add-password", f.row(), { login: "busy.fixture", password: PASSWORD });
    }
    expect((await f.page("add-password", row, { login: "busy.fixture", password: PASSWORD })).status).toBe(429);
  });
});

describe("the Worker's connect routes", () => {
  it("say whether the computer's account is automatic and decide the row with a login", async () => {
    const f = await entryFixture();
    const owner = await f.passwordAccount("owner.fixture");
    const pc = await f.computer();
    const id = "61111111-1111-4111-8111-111111111111", url = `https://granttap.com/api/connect/requests/${id}`;
    const secret = "s".repeat(43);
    const call = (path: string, init: RequestInit = {}) => handleConnectApi(new Request(url + path, init),
      f.auth, f.machines, f.db);
    await call("", { method: "PUT", headers: { authorization: `Bearer ${secret}`, "x-granttap-machine": pc.machineToken },
      body: JSON.stringify({ clientName: "Codex", computerName: "Office PC", passkeyCapable: true, purpose: "account-link",
        machineId: pc.machineId }) });
    expect(await (await call(""))!.json()).toMatchObject({ accountAutomatic: true, accountShared: false,
      purpose: "account-link" });
    expect(await (await call(""))!.json()).not.toHaveProperty("machineVerified");
    // A later snapshot without the header keeps the proof of the same machine.
    await call("", { method: "PUT", headers: { authorization: `Bearer ${secret}` }, body: JSON.stringify({ paired: true }) });
    expect(await (await call(""))!.json()).toMatchObject({ accountAutomatic: true });
    expect(await (await handleConnectApi(new Request(url)))!.json()).toMatchObject({ accountAutomatic: false });
    const signed = await call("/password", { method: "POST", headers: { origin: "https://granttap.com",
      "content-type": "application/json" }, body: JSON.stringify({ login: "owner.fixture", password: PASSWORD }) });
    expect(signed?.status).toBe(200);
    expect(signed?.headers.get("set-cookie")).toContain("HttpOnly");
    expect(await signed!.json()).toEqual({ ok: true, decision: "passkey", outcome: "merged" });
    expect(await (await call("", { headers: { authorization: `Bearer ${secret}` } }))!.json()).toMatchObject({
      decision: "passkey", accountId: owner.accountId, machineId: pc.machineId, accountAutomatic: false });
    const refused = await call("/add-password", { method: "POST", headers: { origin: "https://granttap.com",
      "content-type": "application/json" }, body: JSON.stringify({ login: "late.fixture", password: PASSWORD }) });
    expect(refused?.status).toBe(409);
    expect(refused?.headers.get("set-cookie")).toBeNull();
  });

  it("trust a machine ID only with that machine's token, never from the snapshot", async () => {
    const f = await entryFixture();
    const victim = await f.automaticPhone("Victim PC"), other = await f.computer("Other PC");
    const id = "71111111-1111-4111-8111-111111111111", url = `https://granttap.com/api/connect/requests/${id}`;
    const secret = "t".repeat(43);
    const call = (path: string, init: RequestInit = {}) => handleConnectApi(new Request(url + path, init),
      f.auth, f.machines, f.db);
    const put = (body: Record<string, unknown>, proof?: string) => call("", { method: "PUT", headers: {
      authorization: `Bearer ${secret}`, ...proof ? { "x-granttap-machine": proof } : {} }, body: JSON.stringify(body) });
    const offered = async () => ((await (await call(""))!.json()) as { accountAutomatic: boolean }).accountAutomatic;
    const snapshot = { clientName: "Codex", passkeyCapable: true, purpose: "account-link", machineId: victim.machineId };
    await put({ ...snapshot, machineVerified: true });
    expect(await offered()).toBe(false);
    await put(snapshot, other.machineToken);
    expect(await offered()).toBe(false);
    const added = await call("/add-password", { method: "POST", headers: { origin: "https://granttap.com",
      "content-type": "application/json" }, body: JSON.stringify({ login: "intruder.fixture", password: PASSWORD }) });
    expect(added?.status).toBe(409);
    expect(f.count("SELECT COUNT(*) AS count FROM account_password_credentials")).toBe(0);
    await put(snapshot, victim.machineToken);
    expect(await offered()).toBe(true);
    // Proved, but the victim's account also holds its phone: the page offers no first credential and refuses one.
    expect(await (await call(""))!.json()).toMatchObject({ accountShared: true });
    const proved = await call("/add-password", { method: "POST", headers: { origin: "https://granttap.com",
      "content-type": "application/json" }, body: JSON.stringify({ login: "intruder.fixture", password: PASSWORD }) });
    expect(proved?.status).toBe(409);
    expect(await proved!.json()).toMatchObject({ code: "account_has_devices" });
    // Naming another machine afterwards needs that machine's token again.
    await put({ machineId: other.machineId });
    expect(await offered()).toBe(false);
  });
});
