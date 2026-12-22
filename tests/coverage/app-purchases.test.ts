// @vitest-environment node
import { createHash } from "node:crypto";
import type { D1Database } from "@cloudflare/workers-types";
import type { AppTransaction } from "@apple/app-store-server-library";
import { describe, expect, it } from "vitest";
import { SqliteD1 } from "./account-sqlite";
import { AccountAuth } from "../../worker/account/auth";
import { D1AccountStore } from "../../worker/account/d1-store";
import { APP_APPLE_ID, AppPurchases, LIFETIME } from "../../worker/account/app-purchases";
import { routeAppPurchases } from "../../worker/account/app-purchases/api";
import { appRequirements } from "../../worker/account/app-purchases/requirements";
import { ManagedSubscriptions } from "../../worker/account/subscriptions";
import type { AppleReceipts } from "../../worker/account/subscriptions/apple";

const account = "12345678-1234-4123-8123-123456789012";
const other = "22345678-1234-4123-8123-123456789012";
const computer = (id: number) => `33333333-3333-4333-8333-${String(id).padStart(12, "0")}`;
const tokens: Record<string, string> = { [account]: Buffer.alloc(32, 4).toString("base64url"), [other]: Buffer.alloc(32, 5).toString("base64url") };
const paid = (extra: Partial<AppTransaction> = {}): AppTransaction => ({ bundleId: "com.ziborov.granttap",
  appAppleId: APP_APPLE_ID, receiptType: "Production", appTransactionId: "705000000000001",
  originalPurchaseDate: 1_700_000_000_000, receiptCreationDate: 1_700_000_100_000, ...extra });

async function setup(receipts: Partial<AppleReceipts> | null = {
  transaction: async () => { throw Error("unused"); }, notification: async () => null,
  appTransaction: async (signed: string) => { if (!signed.startsWith("prod")) throw Error("not production"); return paid(); },
  sandboxAppTransaction: async (signed: string) => {
    if (signed !== "sandbox") throw Error("invalid");
    return paid({ receiptType: "Sandbox" });
  },
}) {
  const sqlite = new SqliteD1();
  const db = sqlite as unknown as D1Database;
  const store = new D1AccountStore(db);
  for (const id of [account, other]) {
    await store.createAccount(id, { id: `key-${id}`, accountId: id, publicKey: new Uint8Array([1]), counter: 0 });
    await store.saveSession(createHash("sha256").update(tokens[id]).digest("hex"), id, Date.now() + 60_000);
  }
  const auth = new AccountAuth(store);
  const request = (path: string, init: { body?: unknown; as?: string; method?: string; origin?: string } = {}) =>
    routeAppPurchases(new Request(`https://granttap.com/api/account/${path}`, {
      method: init.method ?? "POST", headers: { authorization: `Bearer ${tokens[init.as ?? account] ?? "x"}`,
        "content-type": "application/json", ...(init.origin ? { origin: init.origin } : {}) },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    }), { db, auth, receipts: (receipts ?? undefined) as AppleReceipts | undefined,
      env: { GRANTTAP_MINIMUM_BUILD_IOS: "400", GRANTTAP_MINIMUM_BUILD_TESTFLIGHT: "x" } });
  return { sqlite, db, request };
}

describe("the paid app's purchase", () => {
  it("publishes the minimum builds from configuration, zero when unset or malformed", async () => {
    expect(appRequirements({})).toEqual({ minimumBuild: { ios: 0, macos: 0, testflight: 0 } });
    expect(appRequirements({ GRANTTAP_MINIMUM_BUILD_IOS: " 401 ", GRANTTAP_MINIMUM_BUILD_MACOS: "402",
      GRANTTAP_MINIMUM_BUILD_TESTFLIGHT: "-1" })).toEqual({ minimumBuild: { ios: 401, macos: 402, testflight: 0 } });
    expect(appRequirements({ GRANTTAP_MINIMUM_BUILD_IOS: "1e3", GRANTTAP_MINIMUM_BUILD_MACOS: "1234567890" }).minimumBuild)
      .toEqual({ ios: 0, macos: 0, testflight: 0 });
    const { request } = await setup(null);
    const reply = await request("app/requirements", { method: "GET", as: "nobody" });
    expect(reply?.status).toBe(200);
    expect(await reply?.json()).toEqual({ minimumBuild: { ios: 400, macos: 0, testflight: 0 } });
    expect((await request("app/requirements"))?.status).toBe(405);
    expect(await request("purchases/other")).toBeNull();
  });

  it("gives the account lifetime access and admits any number of its computers", async () => {
    const { db, request } = await setup();
    const reply = await request("purchases/app-transaction", { body: { signedAppTransaction: "prod-jws" } });
    expect(reply?.status).toBe(200);
    expect(await reply?.json()).toEqual({ accepted: true });
    const ledger = new ManagedSubscriptions(db);
    expect(await ledger.entitlement(account)).toMatchObject({ source: "purchase", limit: null, expiresAt: LIFETIME });
    const admitted = await Promise.all(Array.from({ length: 40 }, (_, id) => ledger.admit(account, computer(id))));
    expect(admitted.every(right => right?.source === "purchase")).toBe(true);
    expect(await ledger.release(account, computer(3))).toBe(true);
    expect(await ledger.admit(account, computer(3))).toBeNull();
    expect(await ledger.admit(account, computer(3), true)).not.toBeNull();
    // The same purchase again changes nothing; another account cannot take it over.
    expect(await (await request("purchases/app-transaction", { body: { signedAppTransaction: "prod-jws" } }))?.json())
      .toEqual({ accepted: true });
    const stolen = await request("purchases/app-transaction", { body: { signedAppTransaction: "prod-jws" }, as: other });
    expect(stolen?.status).toBe(403);
    expect(await ledger.entitlement(other)).toBeNull();
  });

  it("keeps TestFlight and App Review on their grants: a sandbox app transaction grants nothing", async () => {
    const { db, request } = await setup();
    const reply = await request("purchases/app-transaction", { body: { signedAppTransaction: "sandbox" } });
    expect(await reply?.json()).toEqual({ accepted: false, sandbox: true });
    expect(await new ManagedSubscriptions(db).entitlement(account)).toBeNull();
    expect((await request("purchases/app-transaction", { body: { signedAppTransaction: "forged" } }))?.status).toBe(400);
  });

  it("refuses unauthenticated, malformed, cross-origin and unconfigured requests", async () => {
    const { request } = await setup();
    expect((await request("purchases/app-transaction", { method: "GET" }))?.status).toBe(405);
    expect((await request("purchases/app-transaction", { origin: "https://evil.example", body: {} }))?.status).toBe(403);
    expect((await request("purchases/app-transaction", { as: "nobody", body: {} }))?.status).toBe(401);
    for (const body of [{}, { signedAppTransaction: "" }, { signedAppTransaction: "x".repeat(15_001) }]) {
      expect((await request("purchases/app-transaction", { body }))?.status).toBe(400);
    }
    const unconfigured = await setup(null);
    expect((await unconfigured.request("purchases/app-transaction", { body: {} }))?.status).toBe(503);
    const productionOnly = await setup({ appTransaction: async () => { throw Error("no"); } });
    expect((await productionOnly.request("purchases/app-transaction",
      { body: { signedAppTransaction: "prod" } }))?.status).toBe(400);
  });

  it("accepts only GrantTap's own production app transaction, dated plausibly", async () => {
    const { db } = await setup();
    const purchases = new AppPurchases(db, () => 1_700_000_100_000);
    for (const wrong of [{ bundleId: "com.example" }, { appAppleId: 1 }, { receiptType: "Sandbox" },
      { originalPurchaseDate: undefined }, { receiptCreationDate: 1_700_000_200_000 }]) {
      expect(await purchases.accept(account, paid(wrong), "jws")).toBe("invalid");
    }
    expect(await purchases.accept("00000000-0000-4000-8000-000000000000", paid(), "jws")).toBe("invalid");
    // Without Apple's app transaction ID the signed data identifies the purchase.
    expect(await purchases.accept(account, paid({ appTransactionId: undefined }), "first")).toBe("accepted");
    expect(await purchases.accept(other, paid({ appTransactionId: undefined }), "second")).toBe("accepted");
    expect(await purchases.accept(other, paid({ appTransactionId: undefined }), "first")).toBe("other-account");
    expect(await purchases.held(account)).toEqual({ revision: 1_700_000_100_000 });
  });

  it("ranks an existing subscription before the purchase so builds up to 396 keep their grant", async () => {
    const { sqlite, db } = await setup();
    await new AppPurchases(db).accept(account, paid(), "jws");
    sqlite.sqlite.prepare(`INSERT INTO account_subscriptions(original_id,account_id,transaction_id,product_id,seat_limit,
      purchase_date,signed_date,expires_at) VALUES('o',?,'t','com.ziborov.granttap.personal.solo.monthly',2,1,1,?)`)
      .run(account, Date.now() + 60_000);
    const ledger = new ManagedSubscriptions(db);
    expect(await ledger.entitlement(account)).toMatchObject({ source: "subscription", limit: 2 });
    for (let id = 0; id < 5; id++) expect(await ledger.admit(account, computer(id))).not.toBeNull();
    sqlite.sqlite.prepare("UPDATE account_subscriptions SET expires_at=0").run();
    expect(await ledger.entitlement(account)).toMatchObject({ source: "purchase" });
    sqlite.sqlite.prepare("UPDATE account_app_purchases SET revoked_at=1").run();
    expect(await ledger.admit(account, computer(0))).toBeNull();
  });
});
