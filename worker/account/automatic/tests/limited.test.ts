// @vitest-environment node
import { describe, expect, it } from "vitest";
import { ManagedSubscriptions } from "../../subscriptions";
import { routeManagedComputers } from "../../subscriptions/computers";
import type { AppleReceipts } from "../../subscriptions/apple";
import { automaticFixture } from "./fixture";

const phoneKey = Buffer.alloc(32, 7).toString("base64url");
type Devices = { devices: Array<{ id: string; type: string; current: boolean }> };

/** A credentialed account with two computers, and a session its first computer minted from its own grant. */
async function selfRedeemed() {
  const f = await automaticFixture();
  const owner = await f.credentialed();
  const second = (await f.machines.register(owner.accountId, "Second Mac"))!;
  const joined = await f.redeem(await f.grant(owner.machineToken));
  expect(joined.body).toMatchObject({ outcome: "joined", accountId: owner.accountId, automatic: false });
  return { f, owner, second, token: joined.body.token as string };
}

describe("a session that never presented the account's credential", () => {
  it("cannot reach, sign out or remove the account's other computers and devices", async () => {
    const { f, owner, second, token } = await selfRedeemed();
    const opened = await f.native(`machines/${second.id}/requests`, { phonePublicKey: phoneKey }, { token });
    expect(opened.status).toBe(403);
    expect(await opened.json()).toMatchObject({ code: "full_session_required" });
    expect(f.count("SELECT COUNT(*) AS count FROM recovery_requests")).toBe(0);
    expect((await f.native(`machines/${second.id}`, undefined, { token, method: "DELETE" })).status).toBe(403);
    const devices = await (await f.native("devices", undefined, { token, method: "GET" })).json() as Devices;
    const phone = devices.devices.find(device => device.type === "session" && !device.current)!;
    for (const path of [`devices/sessions/${phone.id}`, `devices/computers/${second.id}`]) {
      expect((await f.native(path, undefined, { token, method: "DELETE" })).status, path).toBe(403);
    }
    expect((await f.native("devices/prune", { inactiveDays: 7 }, { token })).status).toBe(403);
    expect(await f.machines.identity(second.machineToken)).toMatchObject({ accountId: owner.accountId });
    expect(await f.auth.accountForToken(owner.phone)).toBe(owner.accountId);
    // It still sees the account, and the owner's full session still reaches the computer.
    expect((await f.native("machines", undefined, { token, method: "GET" })).status).toBe(200);
    expect((await f.native(`machines/${second.id}/requests`, { phonePublicKey: phoneKey }, { token: owner.phone }))
      .status).toBe(201);
  });

  it("cannot delete the account, use its web key or turn its computers off", async () => {
    const { f, owner, second, token } = await selfRedeemed();
    const deleted = await f.native("me", undefined, { token, method: "DELETE" });
    expect(deleted.status).toBe(403);
    expect(await deleted.json()).toMatchObject({ reason: "full-session-required" });
    expect(f.count("SELECT COUNT(*) AS count FROM accounts WHERE id=?", owner.accountId)).toBe(1);
    expect((await f.native("web-key", undefined, { token, method: "DELETE" })).status).toBe(403);
    expect((await f.native("web-key/material", {}, { token, headers: { origin: "https://granttap.com",
      "sec-fetch-site": "same-origin" } })).status).toBe(403);
    expect((await f.native("web-key", undefined, { token, method: "GET" })).status).toBe(200);
    const receipts: AppleReceipts = { transaction: async () => { throw new Error("unused"); },
      notification: async () => { throw new Error("unused"); } };
    const toggle = (method: string, session: string) => routeManagedComputers(new Request(
      `https://granttap.com/api/account/subscriptions/computers/${second.id}`, { method,
        headers: { authorization: `Bearer ${session}` } }), new ManagedSubscriptions(f.db), f.auth, f.machines, receipts);
    expect((await toggle("DELETE", token))?.status).toBe(403);
    expect((await toggle("DELETE", owner.phone))?.status).toBe(200);
    expect((await f.native("me", undefined, { token: owner.phone, method: "DELETE" })).status).toBe(200);
  });

  it("includes a phone's session carried into a credentialed account by a merge", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const pc = await f.computer();
    const phone = (await f.redeem(await f.grant(pc.machineToken))).body.token as string;
    f.sqlite.sqlite.prepare("UPDATE account_machines SET revoked_at=? WHERE id=?").run(Date.now(), pc.machineId);
    expect((await f.redeem(await f.grant(owner.machineToken), phone)).body.outcome).toBe("phone_joined");
    expect(await f.auth.sessionInfo(phone)).toMatchObject({ accountId: owner.accountId, delegated: true, signIn: "pairing" });
    expect((await f.native("me", undefined, { token: phone, method: "DELETE" })).status).toBe(403);
    expect((await f.native(`machines/${owner.machineId}/requests`, { phonePublicKey: phoneKey }, { token: phone }))
      .status).toBe(403);
  });

  it("is not a sign-in token: App Review's token session may still delete its account", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const issued = await f.native("login-tokens", { name: "Reviewer", expiresInSeconds: 3_600, maxUses: 1 },
      { token: owner.phone });
    const secret = (await issued.json() as { secret: string }).secret;
    const reviewer = (await (await f.native("login-tokens/redeem", { secret })).json() as { token: string }).token;
    expect((await f.native("me", undefined, { token: reviewer, method: "DELETE" })).status).toBe(200);
  });
});

describe("an automatic account's first credential", () => {
  it("drops the sign-in tokens and invitations it issued while it had none", async () => {
    const f = await automaticFixture();
    const pc = await f.computer();
    const phone = (await f.redeem(await f.grant(pc.machineToken))).body.token as string;
    const issued = await f.native("login-tokens", { name: "Spare", expiresInSeconds: 3_600, maxUses: 5 }, { token: phone });
    expect(issued.status).toBe(201);
    const secret = (await issued.json() as { secret: string }).secret;
    expect((await f.native("device-invites", {}, { token: phone })).status).toBe(200);
    const set = await f.native("password/credential", { login: "owner.fixture",
      password: "A fixture passphrase for testing 2026" }, { token: phone });
    expect(set.status).toBe(200);
    expect(f.count("SELECT COUNT(*) AS count FROM account_login_tokens")).toBe(0);
    expect(f.count("SELECT COUNT(*) AS count FROM account_device_invites")).toBe(0);
    expect((await f.native("login-tokens/redeem", { secret })).status).toBe(410);
  });
});

describe("a phone with no session scanning an automatic account's computer", () => {
  it("gets a delegated session when that account already holds more than the computer", async () => {
    const f = await automaticFixture();
    const pc = await f.computer();
    const first = await f.redeem(await f.grant(pc.machineToken));
    expect(first.body).toMatchObject({ outcome: "joined", automatic: true, delegated: false });
    const laptop = (await f.machines.register(pc.accountId, "Laptop"))!;
    // Someone who saw the QR scans it: the computer pairs, but the account's other devices stay out of reach.
    const second = await f.redeem(await f.grant(pc.machineToken));
    expect(second.body).toMatchObject({ outcome: "joined", accountId: pc.accountId, automatic: true, delegated: true });
    const token = second.body.token as string;
    expect(await f.auth.canManageCredentials(token)).toBe(false);
    expect((await f.native(`machines/${laptop.id}/requests`, { phonePublicKey: phoneKey }, { token })).status).toBe(403);
    const options = await (await f.native("registration/options", undefined, { token })).json() as { ceremonyId: string };
    expect(f.sqlite.sqlite.prepare("SELECT kind FROM ceremonies WHERE id=?").get(options.ceremonyId))
      .toEqual({ kind: "registration" });
    expect((await f.native(`machines/${laptop.id}/requests`, { phonePublicKey: phoneKey },
      { token: first.body.token as string })).status).toBe(201);
  });
});
