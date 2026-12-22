import type { D1Database } from "@cloudflare/workers-types";
import type { AccountAuth } from "../auth";
import { boundedJSON, json, sessionToken } from "../http";
import type { AppleReceipts } from "../subscriptions/apple";
import { AppPurchases } from "./index";
import { appRequirements } from "./requirements";

const PURCHASE_PATH = "/api/account/purchases/app-transaction";
const REQUIREMENTS_PATH = "/api/account/app/requirements";

/**
 * `POST purchases/app-transaction` takes the app's StoreKit `AppTransaction` JWS. A production one Apple signed
 * for GrantTap is the account's lifetime relay access. A sandbox one (TestFlight, App Review) is genuine but
 * grants nothing: those installs keep the tester and review grants. `GET app/requirements` is public.
 */
export async function routeAppPurchases(request: Request, services: { db: D1Database; auth: AccountAuth;
  receipts?: AppleReceipts; env?: Record<string, string | undefined> }): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  if (path === REQUIREMENTS_PATH) {
    return request.method === "GET" ? json(200, appRequirements(services.env))
      : json(405, { error: "Method not allowed." });
  }
  if (path !== PURCHASE_PATH) return null;
  if (request.method !== "POST") return json(405, { error: "Method not allowed." });
  const origin = request.headers.get("origin");
  if (origin && origin !== "https://granttap.com") return json(403, { error: "Origin not allowed." });
  const { receipts } = services;
  if (!receipts?.appTransaction) return json(503, { error: "Purchase verification is not configured." });
  const account = await services.auth.accountForToken(sessionToken(request));
  if (!account) return json(401, { error: "Sign in required." });
  const body = await boundedJSON(request);
  const signed = body?.signedAppTransaction;
  if (typeof signed !== "string" || !signed || signed.length > 15_000) {
    return json(400, { error: "A signed Apple app transaction is required." });
  }
  let purchase;
  try { purchase = await receipts.appTransaction(signed); }
  catch {
    // Production first; only an app transaction Apple signed for the Sandbox falls through, and it grants nothing.
    try { if (receipts.sandboxAppTransaction) await receipts.sandboxAppTransaction(signed); else throw Error(); }
    catch { return json(400, { error: "Apple could not verify this app transaction." }); }
    return json(200, { accepted: false, sandbox: true });
  }
  const outcome = await new AppPurchases(services.db).accept(account, purchase, signed);
  if (outcome === "other-account") {
    return json(403, { error: "This App Store purchase is linked to a different GrantTap account." });
  }
  return json(200, { accepted: outcome === "accepted" });
}
