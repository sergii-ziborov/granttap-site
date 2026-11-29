// @vitest-environment node
import { describe, expect, it } from "vitest";
import { handleAccountApi } from "../../api";
import { ManagedSubscriptions } from "../../subscriptions";
import type { AppleReceipts } from "../../subscriptions/apple";
import { reconcileSubscription } from "../../subscriptions/reconcile";
import { mergeAccounts } from "..";
import { mergeFixture } from "./fixture";

const solo = "com.ziborov.granttap.personal.solo.monthly";

/** A purchase made while the phone was in the automatic account `token`. */
function purchase(token: string, environment = "Production", extra: Record<string, unknown> = {}) {
  return { originalTransactionId: `original-${environment}`, transactionId: `t-${Date.now()}`, appAccountToken: token,
    bundleId: "com.ziborov.granttap", environment, productId: solo, type: "Auto-Renewable Subscription",
    purchaseDate: Date.now() - 1_000, signedDate: Date.now(), expiresDate: Date.now() + 600_000, ...extra } as never;
}

describe("Apple receipts of a merged automatic account", () => {
  it("are accepted, reconciled and admitted for the account it was merged into", async () => {
    const f = mergeFixture();
    const automatic = f.account("automatic"), owner = f.account("passkey"), stranger = f.account("passkey");
    const ledger = new ManagedSubscriptions(f.db);
    expect(await ledger.acceptVerified(automatic, purchase(automatic))).toBe(true);
    const machine = (await f.machines.register(automatic, "PC"))!;
    expect(await mergeAccounts(f.db, automatic, owner)).toBe(true);

    const renewal = purchase(automatic.toUpperCase(), "Production", { signedDate: Date.now() + 1 });
    expect(await ledger.belongsTo(owner, renewal)).toBe(true);
    expect(await ledger.belongsTo(stranger, renewal)).toBe(false);
    expect(await ledger.receiptOwner(purchase(stranger))).toBe(stranger);
    expect(await ledger.receiptOwner({ ...purchase(owner) as object, appAccountToken: undefined } as never)).toBeNull();
    expect(await ledger.acceptVerified(owner, renewal)).toBe(true);
    expect(await ledger.acceptVerified(stranger, renewal)).toBe(false);
    expect(await ledger.acceptSandbox(owner, purchase(automatic, "Sandbox"))).toBe(true);
    expect(await ledger.entitlement(owner)).toMatchObject({ source: "subscription", environment: "production" });

    const receipts: AppleReceipts = { transaction: async () => purchase(automatic), notification: async () => purchase(automatic),
      refresh: async () => [purchase(automatic, "Production", { signedDate: Date.now() + 2 })] };
    await expect(reconcileSubscription(ledger, receipts, owner)).resolves.toBeUndefined();

    const billing = { signingKey: Buffer.alloc(32, 7), receipts };
    const call = async (path: string, token: string, body: unknown) => {
      const response = await handleAccountApi(new Request(`https://granttap.com/api/account/${path}`, { method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(body) }), f.db, billing);
      return { status: response!.status, body: await response!.json() as Record<string, unknown> };
    };
    const ownerSession = await f.session(owner), strangerSession = await f.session(stranger);
    expect(await call("subscriptions/receipt", ownerSession, { signedTransaction: "signed" }))
      .toMatchObject({ status: 200, body: { entitlement: { source: "subscription" } } });
    expect((await call("subscriptions/receipt", strangerSession, { signedTransaction: "signed" })).status).toBe(403);
    expect(await call("subscriptions/notification", "", { signedPayload: "signed" }))
      .toMatchObject({ status: 200, body: { entitlement: { source: "subscription" } } });
    const admitted = await call("machine/admission", machine.machineToken,
      { publicKey: Buffer.alloc(32, 3).toString("base64"), room: "fixture-room" });
    expect(admitted.status).toBe(200);
    expect(JSON.parse(Buffer.from(String(admitted.body.ticket).split(".")[0], "base64url").toString()))
      .toMatchObject({ accountId: owner, computerId: machine.id });
  });

  it("never replace the plan the account holds with a newer purchase that is refunded, expired or smaller", async () => {
    const f = mergeFixture();
    const owner = f.account("passkey"), ledger = new ManagedSubscriptions(f.db);
    const team = "com.ziborov.granttap.personal.studio.monthly", now = Date.now();
    const plan = (original: string, account: string, productId: string, extra: Record<string, unknown>) =>
      ({ ...purchase(account) as object, originalTransactionId: original, productId, ...extra }) as never;
    expect(await ledger.acceptVerified(owner, plan("owner-plan", owner, team,
      { purchaseDate: now - 100 * 86_400_000, expiresDate: now + 600_000 }))).toBe(true);
    const machine = (await f.machines.register(owner, "Mac"))!;
    for (const extra of [{ revocationDate: now - 1 }, { expiresDate: now - 1 }, {}]) {
      const automatic = f.account("automatic");
      expect(await ledger.acceptVerified(automatic, plan(`automatic-${JSON.stringify(extra)}`, automatic, solo,
        { purchaseDate: now - 10 * 86_400_000, ...extra }))).toBe(true);
      expect(await mergeAccounts(f.db, automatic, owner)).toBe(true);
      expect(await ledger.entitlement(owner), JSON.stringify(extra)).toMatchObject({ limit: 15, productId: team });
    }
    expect(await ledger.originalTransaction(owner)).toBe("owner-plan");
    expect(await ledger.admit(owner, machine.id)).toMatchObject({ limit: 15 });
    // A tester grant that is active and lasts longer replaces the target's revoked one.
    const tester = f.account("automatic");
    f.sql("INSERT INTO account_beta_relay_grants(account_id,expires_at,revoked_at) VALUES(?,?,1),(?,?,NULL)",
      owner, now + 1_000, tester, now + 86_400_000);
    expect(await mergeAccounts(f.db, tester, owner)).toBe(true);
    expect(f.all("SELECT expires_at,revoked_at FROM account_beta_relay_grants WHERE account_id=?", owner))
      .toEqual([{ expires_at: now + 86_400_000, revoked_at: null }]);
  });
});
