// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { AccountMachines } from "../../machines";
import { routeMachineSignIn, signInMachine } from "..";
import { entryFixture } from "./fixture";

const signIn = async (f: Awaited<ReturnType<typeof entryFixture>>, machineToken: string, accountToken: unknown,
  headers: Record<string, string> = {}) => {
  const response = await f.native("machine/sign-in", { accountToken }, { token: machineToken, headers });
  return { status: response.status, body: await response.json() as Record<string, unknown> };
};

describe("a computer signing in to the account of a session it holds", () => {
  it("merges an automatic account that holds only this computer and keeps its machine ID and token", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const pc = await f.computer();
    expect(await signIn(f, pc.machineToken, owner.phone)).toEqual({ status: 200, body: { accountId: owner.accountId,
      machineId: pc.machineId, outcome: "merged", automatic: false } });
    expect(await f.machines.identity(pc.machineToken)).toEqual({ accountId: owner.accountId, machineId: pc.machineId,
      automatic: false });
    expect(f.count("SELECT COUNT(*) AS count FROM accounts WHERE id=?", pc.accountId)).toBe(0);
    expect(f.count("SELECT COUNT(*) AS count FROM account_aliases WHERE alias_id=? AND account_id=?",
      pc.accountId, owner.accountId)).toBe(1);
  });

  it("moves only this computer out of an automatic account that holds a phone, other computers or a purchase", async () => {
    const f = await entryFixture();
    const other = await f.credentialed();
    // The owner's automatic account: the home computer, the owner's phone and a laptop the phone joined by a scan.
    const home = await f.automaticPhone("Home PC"), laptop = await f.computer("Laptop");
    expect((await f.redeem(await f.grant(laptop.machineToken), home.phone)).body.outcome).toBe("computer_joined");
    // Whoever holds the laptop's machine token signs it in to their own account: the laptop goes alone.
    expect(await signIn(f, laptop.machineToken, other.phone)).toEqual({ status: 200, body: { accountId: other.accountId,
      machineId: laptop.machineId, outcome: "moved", automatic: false } });
    expect(await f.machines.identity(home.machineToken)).toMatchObject({ accountId: home.accountId, automatic: true });
    expect(await f.auth.accountForToken(home.phone)).toBe(home.accountId);
    expect(await f.auth.canManageCredentials(home.phone)).toBe(true);
    // Their account cannot reach the home computer it never held.
    const reach = await f.native(`machines/${home.machineId}/requests`,
      { phonePublicKey: Buffer.alloc(32, 7).toString("base64url") }, { token: other.phone });
    expect(reach.status).toBe(400);
    // A purchase stays too: a computer alone with a subscription moves without it.
    const bought = await f.computer("Bought on");
    f.sqlite.sqlite.prepare(`INSERT INTO account_subscriptions(original_id,account_id,transaction_id,product_id,seat_limit,
      purchase_date,signed_date,expires_at) VALUES('apple',?,'t','p',2,0,0,0)`).run(bought.accountId);
    expect((await signIn(f, bought.machineToken, other.phone)).body).toMatchObject({ outcome: "moved" });
    expect(f.count("SELECT COUNT(*) AS count FROM account_subscriptions WHERE account_id=?", bought.accountId)).toBe(1);
  });

  it("moves only this computer out of a credentialed account and releases its seat there", async () => {
    const f = await entryFixture();
    const from = await f.credentialed(), into = await f.credentialed();
    const other = (await f.machines.register(from.accountId, "Studio Mac"))!;
    f.sqlite.sqlite.prepare("INSERT INTO managed_computers(computer_id,account_id,expires_at) VALUES(?,?,?)")
      .run(from.machineId, from.accountId, Date.now() + 60_000);
    expect(await signIn(f, from.machineToken, into.phone)).toEqual({ status: 200, body: { accountId: into.accountId,
      machineId: from.machineId, outcome: "moved", automatic: false } });
    expect(await f.machines.owner(from.machineId)).toBe(into.accountId);
    expect(await f.machines.owner(other.id)).toBe(from.accountId);
    expect(f.count("SELECT COUNT(*) AS count FROM managed_computers WHERE computer_id=?", from.machineId)).toBe(0);
    expect(await f.auth.accountForToken(from.phone)).toBe(from.accountId);
  });

  it("answers same for its own account, and joins two automatic accounts into the session's", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    expect((await signIn(f, owner.machineToken, owner.phone)).body).toMatchObject({ outcome: "same",
      accountId: owner.accountId });
    const first = await f.automaticPhone("First"), second = await f.computer("Second");
    expect((await signIn(f, second.machineToken, first.phone)).body).toEqual({ accountId: first.accountId,
      machineId: second.machineId, outcome: "merged", automatic: true });
    expect(await f.machines.list(first.accountId)).toHaveLength(2);
  });

  it("needs a full session: a delegated, sign-in token or ended session changes nothing", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const pc = await f.computer();
    const delegated = (await f.redeem(await f.grant(owner.machineToken))).body.token as string;
    expect(await signIn(f, pc.machineToken, delegated)).toMatchObject({ status: 403,
      body: { code: "full_session_required" } });
    const issued = await f.native("login-tokens", { name: "Reviewer", expiresInSeconds: 3_600, maxUses: 1 },
      { token: owner.phone });
    const secret = (await issued.json() as { secret: string }).secret;
    const limited = (await (await f.native("login-tokens/redeem", { secret })).json() as { token: string }).token;
    expect((await signIn(f, pc.machineToken, limited)).status).toBe(403);
    expect(await signIn(f, pc.machineToken, "A".repeat(43))).toMatchObject({ status: 403,
      body: { code: "sign_in_required" } });
    expect(await signIn(f, pc.machineToken, "short")).toMatchObject({ status: 400, body: { code: "invalid" } });
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId, automatic: true });
  });

  it("refuses a browser, a missing or revoked machine token and other methods", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const pc = await f.computer();
    expect(await signIn(f, pc.machineToken, owner.phone, { origin: "https://granttap.com" }))
      .toMatchObject({ status: 403, body: { code: "native_only" } });
    expect((await f.native("machine/sign-in", { accountToken: owner.phone })).status).toBe(401);
    await f.machines.revokeSelf(pc.machineToken);
    expect((await signIn(f, pc.machineToken, owner.phone)).status).toBe(401);
    expect((await f.native("machine/sign-in", undefined, { method: "GET", token: owner.machineToken })).status).toBe(405);
  });

  it("answers 503 when the computer cannot be signed in, and gives up after a second lost race", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const vanishing = { identity: async () => ({ accountId: owner.accountId, machineId: f.id(), automatic: false }),
      owner: async () => null } as unknown as AccountMachines;
    const response = await routeMachineSignIn(new Request("https://granttap.com/api/account/machine/sign-in", {
      method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${"m".repeat(43)}` },
      body: JSON.stringify({ accountToken: owner.phone }) }), { db: f.db, auth: f.auth, machines: vanishing });
    expect(response?.status).toBe(503);
    expect(await routeMachineSignIn(new Request("https://granttap.com/api/account/other"),
      { db: f.db, auth: f.auth, machines: f.machines })).toBeNull();
    // Into an account that no longer exists neither a merge nor a move can succeed.
    const pc = await f.computer();
    expect(await signInMachine(f.db, f.machines, pc.machineId, f.id())).toBeNull();
    expect(await signInMachine(f.db, f.machines, owner.machineId, f.id())).toBeNull();
    expect(await f.machines.owner(pc.machineId)).toBe(pc.accountId);
  });
});
