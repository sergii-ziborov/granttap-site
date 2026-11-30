// @vitest-environment node
import { describe, expect, it } from "vitest";
import { automaticFixture } from "./fixture";

type Devices = { devices: Array<Record<string, unknown>> };

describe("redeeming a pairing grant", () => {
  it("signs a phone with no session in to the computer's automatic account with a full session, once", async () => {
    const f = await automaticFixture();
    const pc = await f.computer();
    const code = await f.grant(pc.machineToken);
    const joined = await f.redeem(code);
    expect(joined).toMatchObject({ status: 200, body: { outcome: "joined", accountId: pc.accountId,
      machineId: pc.machineId, automatic: true } });
    const token = joined.body.token as string;
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(await f.auth.accountForToken(token)).toBe(pc.accountId);
    expect(await f.auth.canManageCredentials(token)).toBe(true);
    const devices = await (await f.native("devices", undefined, { token, method: "GET" })).json() as Devices;
    expect(devices.devices.find(device => device.current)).toMatchObject({ kind: "app", signIn: "pairing", delegated: false });
    expect(await f.redeem(code)).toMatchObject({ status: 410, body: { code: "grant_expired" } });
  });

  it("gives a phone with no session a delegated session of a computer's credentialed account", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const joined = await f.redeem(await f.grant(owner.machineToken));
    expect(joined.body).toMatchObject({ outcome: "joined", accountId: owner.accountId, automatic: false });
    const token = joined.body.token as string;
    expect(await f.auth.accountForToken(token)).toBe(owner.accountId);
    expect(await f.auth.canManageCredentials(token)).toBe(false);
    expect((await f.native("device-invites", {}, { token })).status).toBe(403);
  });

  it("does nothing but use the grant when the phone is already in the computer's account", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const code = await f.grant(owner.machineToken);
    expect(await f.redeem(code, owner.phone)).toEqual({ status: 200, body: { outcome: "same",
      accountId: owner.accountId, machineId: owner.machineId, automatic: false } });
    expect(await f.redeem(code, owner.phone)).toMatchObject({ status: 410 });
  });

  it("moves an automatic computer into the phone's account, keeping its machine ID and token", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const pc = await f.computer();
    const answer = await f.redeem(await f.grant(pc.machineToken), owner.phone);
    expect(answer).toEqual({ status: 200, body: { outcome: "computer_joined", accountId: owner.accountId,
      machineId: pc.machineId, automatic: false } });
    expect(await f.machines.identity(pc.machineToken)).toEqual({ accountId: owner.accountId, machineId: pc.machineId,
      automatic: false });
    expect(f.count("SELECT COUNT(*) AS count FROM accounts WHERE id=?", pc.accountId)).toBe(0);
    expect(f.sqlite.sqlite.prepare("SELECT account_id FROM account_aliases WHERE alias_id=?").get(pc.accountId))
      .toEqual({ account_id: owner.accountId });
    expect(await f.auth.canManageCredentials(owner.phone)).toBe(true);
    expect(f.count("SELECT COUNT(*) AS count FROM account_pairing_grants")).toBe(0);
  });

  it("never brings a scanning phone's computers into a credentialed account, confirmed or not, and keeps the grant", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    // A stranger's phone in its own automatic account, with a computer of its own, scans the owner's QR.
    const strangerPc = await f.computer("Stranger's computer");
    const stranger = (await f.redeem(await f.grant(strangerPc.machineToken))).body.token as string;
    const code = await f.grant(owner.machineToken);
    const refused = { status: 409, body: { code: "sign_in_to_merge", accountId: owner.accountId, machineId: owner.machineId,
      error: "This computer's GrantTap account has a passkey or login. Sign in with it on this phone to bring your "
        + "computers and subscription into that account." } };
    expect(await f.redeem(code, stranger)).toEqual(refused);
    const confirmed = await f.native("pairing-grants/redeem", { grant: code, confirm: true }, { token: stranger });
    expect({ status: confirmed.status, body: await confirmed.json() }).toEqual(refused);
    expect(await f.machines.identity(strangerPc.machineToken)).toMatchObject({ accountId: strangerPc.accountId,
      automatic: true });
    expect(await f.machines.list(owner.accountId)).toHaveLength(1);
    expect(await f.auth.accountForToken(stranger)).toBe(strangerPc.accountId);
    expect(await f.auth.canManageCredentials(stranger)).toBe(true);
    expect(f.count("SELECT COUNT(*) AS count FROM account_aliases")).toBe(0);
    // The grant stays open for the computer's owner.
    expect(await f.redeem(code, owner.phone)).toMatchObject({ status: 200, body: { outcome: "same" } });
  });

  it("never brings a purchase or another phone, and moves a phone's account that holds only that phone at once", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const bought = await f.computer("Bought on");
    const phone = (await f.redeem(await f.grant(bought.machineToken))).body.token as string;
    f.sqlite.sqlite.prepare("UPDATE account_machines SET revoked_at=? WHERE id=?").run(Date.now(), bought.machineId);
    f.sqlite.sqlite.prepare(`INSERT INTO account_subscriptions(original_id,account_id,transaction_id,product_id,seat_limit,
      purchase_date,signed_date,expires_at) VALUES('apple',?,'t','p',2,0,0,0)`).run(bought.accountId);
    const code = await f.grant(owner.machineToken);
    expect(await f.redeem(code, phone)).toMatchObject({ status: 409, body: { code: "sign_in_to_merge" } });
    f.sqlite.sqlite.prepare("DELETE FROM account_subscriptions").run();
    const second = (await f.auth.createSession(bought.accountId)).token;
    expect(await f.redeem(code, phone)).toMatchObject({ status: 409, body: { code: "sign_in_to_merge" } });
    await f.auth.logout(second);
    expect(await f.redeem(code, phone)).toEqual({ status: 200, body: { outcome: "phone_joined",
      accountId: owner.accountId, machineId: owner.machineId, automatic: false } });
    // The phone is in the owner's account now, with a session that never presented its credential.
    expect(await f.auth.accountForToken(phone)).toBe(owner.accountId);
    expect(await f.auth.canManageCredentials(phone)).toBe(false);
    expect(f.count("SELECT COUNT(*) AS count FROM accounts WHERE id=?", bought.accountId)).toBe(0);
    expect(await f.redeem(code, phone)).toMatchObject({ status: 410 });
  });

  it("joins two automatic accounts into the phone's, which stays automatic and full", async () => {
    const f = await automaticFixture();
    const first = await f.computer("First");
    const phone = (await f.redeem(await f.grant(first.machineToken))).body.token as string;
    const second = await f.computer("Second");
    const answer = await f.redeem(await f.grant(second.machineToken), phone);
    expect(answer.body).toEqual({ outcome: "computer_joined", accountId: first.accountId, machineId: second.machineId,
      automatic: true });
    expect(await f.machines.list(first.accountId)).toHaveLength(2);
    expect(await f.auth.canManageCredentials(phone)).toBe(true);
  });

  it("moves only the scanned computer out of an automatic account that holds more than that computer", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const home = await f.computer("Home PC");
    const homePhone = (await f.redeem(await f.grant(home.machineToken))).body.token as string;
    const laptop = await f.computer("Laptop");
    expect((await f.redeem(await f.grant(laptop.machineToken), homePhone)).body.outcome).toBe("computer_joined");
    // Someone signed in elsewhere scans the laptop's QR: the laptop goes, the home account keeps the rest.
    const answer = await f.redeem(await f.grant(laptop.machineToken), owner.phone);
    expect(answer).toEqual({ status: 200, body: { outcome: "computer_joined", accountId: owner.accountId,
      machineId: laptop.machineId, automatic: false } });
    expect(await f.machines.identity(laptop.machineToken)).toMatchObject({ accountId: owner.accountId });
    expect(await f.machines.identity(home.machineToken)).toMatchObject({ accountId: home.accountId, automatic: true });
    expect(await f.auth.accountForToken(homePhone)).toBe(home.accountId);
    expect(await f.auth.canManageCredentials(homePhone)).toBe(true);
    expect(f.count("SELECT COUNT(*) AS count FROM account_aliases")).toBe(1);
    expect(f.count("SELECT COUNT(*) AS count FROM account_pairing_grants")).toBe(0);
  });

  it("lets no delegated session join accounts", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const joined = (await f.redeem(await f.grant(owner.machineToken))).body.token as string;
    const pc = await f.computer();
    const code = await f.grant(pc.machineToken);
    expect(await f.redeem(code, joined)).toMatchObject({ status: 403, body: { code: "full_session_required" } });
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId });
    expect(await f.redeem(code, owner.phone)).toMatchObject({ status: 200, body: { outcome: "computer_joined" } });
  });

  it("refuses two different credentialed accounts and keeps the grant for another scan", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed(), other = await f.credentialed();
    const code = await f.grant(owner.machineToken);
    expect(await f.redeem(code, other.phone)).toEqual({ status: 409, body: { code: "different_account",
      accountId: owner.accountId, error: "This computer is signed in to another GrantTap account." } });
    expect(await f.machines.identity(owner.machineToken)).toMatchObject({ accountId: owner.accountId });
    expect(await f.redeem(code)).toMatchObject({ status: 200, body: { outcome: "joined" } });
  });

  it("does not let a sign-in token session join accounts", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const issued = await f.native("login-tokens", { name: "Reviewer", expiresInSeconds: 3_600, maxUses: 1 },
      { token: owner.phone });
    const secret = (await issued.json() as { secret: string }).secret;
    const redeemed = await f.native("login-tokens/redeem", { secret });
    const limited = (await redeemed.json() as { token: string }).token;
    const pc = await f.computer();
    const code = await f.grant(pc.machineToken);
    expect(await f.redeem(code, limited)).toMatchObject({ status: 403, body: { code: "full_session_required" } });
    expect(await f.redeem(code, owner.phone)).toMatchObject({ status: 200, body: { outcome: "computer_joined" } });
  });

  it("answers 410 for an expired grant or a revoked computer, 401 for a bad session and 400, 403, 405 for bad calls", async () => {
    const f = await automaticFixture();
    const pc = await f.computer();
    const expired = await f.grant(pc.machineToken);
    f.sqlite.sqlite.prepare("UPDATE account_pairing_grants SET expires_at=?").run(Date.now() - 1);
    expect(await f.redeem(expired)).toMatchObject({ status: 410, body: { code: "grant_expired" } });
    const revoked = await f.grant(pc.machineToken);
    await f.machines.revokeSelf(pc.machineToken);
    expect(await f.redeem(revoked)).toMatchObject({ status: 410 });
    expect(await f.redeem(revoked, "A".repeat(43))).toMatchObject({ status: 401, body: { code: "sign_in_required" } });
    const malformed = await f.native("pairing-grants/redeem", { grant: revoked }, { headers: { authorization: "Basic x" } });
    expect(malformed.status).toBe(401);
    expect(await f.redeem("short")).toMatchObject({ status: 400 });
    expect((await f.native("pairing-grants/redeem", { grant: revoked },
      { headers: { origin: "https://granttap.com" } })).status).toBe(403);
    expect((await f.native("pairing-grants/redeem", undefined, { method: "GET" })).status).toBe(405);
  });

  it("limits redemptions per address, counting an IPv6 /64 as one address", async () => {
    const f = await automaticFixture();
    for (let index = 0; index < 60; index++) expect((await f.redeem("A".repeat(43))).status).toBe(410);
    const limited = await f.native("pairing-grants/redeem", { grant: "A".repeat(43) });
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("900");
    expect((await f.native("pairing-grants/redeem", { grant: "A".repeat(43) }, { ip: "198.51.100.2" })).status).toBe(410);
    for (let index = 0; index < 60; index++) {
      await f.native("pairing-grants/redeem", { grant: "A".repeat(43) }, { ip: `2001:db8:1:2::${index.toString(16)}` });
    }
    expect((await f.native("pairing-grants/redeem", { grant: "A".repeat(43) },
      { ip: "2001:db8:1:2:ffff:ffff:ffff:ffff" })).status).toBe(429);
    expect((await f.native("pairing-grants/redeem", { grant: "A".repeat(43) }, { ip: "2001:db8:1:3::1" })).status).toBe(410);
  });

  it("limits redemptions per network, so one IPv6 /48 cannot fill the address counters everyone shares", async () => {
    const f = await automaticFixture();
    const addressRows = () => f.count(`SELECT COUNT(*) AS count FROM account_password_attempts
      WHERE bucket>='pairing-redeem:' AND bucket<'pairing-redeem;'`);
    const from = (ip: string) => f.native("pairing-grants/redeem", { grant: "A".repeat(43) }, { ip });
    for (let index = 0; index < 300; index++) expect((await from(`2001:db8:5:${index.toString(16)}::1`)).status).toBe(410);
    expect(addressRows()).toBe(300);
    // A new /64 of the same /48 is refused, and its refused attempt leaves no address counter behind.
    expect((await from("2001:db8:5:ffff::1")).status).toBe(429);
    expect(addressRows()).toBe(300);
    expect((await from("2001:db8:6::1")).status).toBe(410);
  }, 30_000);
});
