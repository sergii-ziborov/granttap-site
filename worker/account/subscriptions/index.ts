import type { D1Database } from "@cloudflare/workers-types";
import type { JWSTransactionDecodedPayload } from "@apple/app-store-server-library";
import { SubscriptionRetention } from "../subscription-retention";
import { launchOffer } from "../../../app/ProductOffer";
import { REVIEW_ACCESS_LEASE, reviewAccess, type ReviewAccess } from "../review-access";
import { aliasTarget } from "../merge";
import { AppPurchases, LIFETIME } from "../app-purchases";

const products: Record<string, number> = Object.fromEntries(
  launchOffer.plans.map(plan => [plan.productId, plan.computers]));
type Environment = "production" | "sandbox";
/**
 * `purchase` is the paid app's verified App Store transaction. `subscription` is a plan bought before GrantTap
 * became a paid download; its `limit` is reported for builds up to 396 but no longer enforced. `beta` is an
 * operator's tester grant or the App Review account; `review` marks the latter.
 */
type Entitlement = { source: "beta" | "subscription" | "purchase"; limit: number | null; expiresAt: number;
  revision: number; productId?: string; isTrial?: boolean; environment?: Environment; review?: true };
type ReceiptRow = { seat_limit: number; expires_at: number; signed_date: number; revoked: number;
  product_id: string; is_trial: number };
const tables = { production: "account_subscriptions", sandbox: "account_sandbox_subscriptions" } as const;
const COMPUTER = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const finite = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;
export const isManagedSubscription = (receipt: JWSTransactionDecodedPayload) =>
  receipt.type === "Auto-Renewable Subscription" && !!products[receipt.productId ?? ""];

/** Only the authenticated API may call this with Apple-verified data. */
export class ManagedSubscriptions {
  constructor(private readonly db: D1Database, private readonly now: () => number = Date.now,
              private readonly review: ReviewAccess = reviewAccess()) {}

  /** The purchase that grants the account's plan (`activeReceipt`), or else its latest one. */
  async originalTransaction(accountId: string): Promise<string | null> {
    const row = await this.db.prepare(`SELECT original_id FROM account_subscriptions WHERE account_id=?
      ORDER BY (revoked=0 AND expires_at>?) DESC,seat_limit DESC,expires_at DESC,purchase_date DESC,signed_date DESC LIMIT 1`)
      .bind(accountId, this.now()).first<{ original_id: string }>();
    return row?.original_id ?? null;
  }

  async acceptVerified(accountId: string, receipt: JWSTransactionDecodedPayload): Promise<boolean> {
    if (!await this.acceptable(accountId, receipt, "Production")) return false;
    const changed = await this.store("production", accountId, receipt);
    await new SubscriptionRetention(this.db, this.now).recordVerifiedPurchase(accountId, receipt);
    return changed;
  }

  /**
   * A purchase Apple signed for the Sandbox, as TestFlight and App Review make
   * them, grants the same plan as a production one. It is kept apart so that it
   * is never sent to Apple's production API or offered retention pricing.
   */
  async acceptSandbox(accountId: string, receipt: JWSTransactionDecodedPayload): Promise<boolean> {
    if (!await this.acceptable(accountId, receipt, "Sandbox")) return false;
    return this.store("sandbox", accountId, receipt);
  }

  /**
   * The account a receipt's `appAccountToken` names now: the account itself, or the one an automatic account
   * was merged into. Apple keeps the UUID the purchase was made with.
   */
  async receiptOwner(receipt: JWSTransactionDecodedPayload): Promise<string | null> {
    const token = receipt.appAccountToken?.toLowerCase();
    return token ? await aliasTarget(this.db, token) ?? token : null;
  }

  async belongsTo(accountId: string, receipt: JWSTransactionDecodedPayload): Promise<boolean> {
    return (await this.receiptOwner(receipt)) === accountId.toLowerCase();
  }

  private async acceptable(accountId: string, receipt: JWSTransactionDecodedPayload, environment: string) {
    const limit = receipt.productId && products[receipt.productId];
    return !(!limit
      || receipt.bundleId !== "com.ziborov.granttap" || receipt.type !== "Auto-Renewable Subscription"
      || receipt.environment !== environment
      || !receipt.originalTransactionId || !receipt.transactionId
      || !finite(receipt.expiresDate) || !finite(receipt.purchaseDate) || !finite(receipt.signedDate)
      || receipt.signedDate > this.now() + 60_000) && await this.belongsTo(accountId, receipt);
  }

  private async store(environment: Environment, accountId: string, receipt: JWSTransactionDecodedPayload) {
    const revoked = receipt.revocationDate != null || receipt.isUpgraded === true;
    const table = tables[environment];
    const result = await this.db.prepare(`
      INSERT INTO ${table}(original_id,account_id,transaction_id,product_id,
        seat_limit,purchase_date,signed_date,expires_at,revoked,is_trial)
      SELECT ?,id,?,?,?,?,?,?,?,? FROM accounts WHERE id=?
      ON CONFLICT(original_id) DO UPDATE SET transaction_id=excluded.transaction_id,
        product_id=excluded.product_id,seat_limit=excluded.seat_limit,purchase_date=excluded.purchase_date,
        signed_date=excluded.signed_date,expires_at=excluded.expires_at,revoked=excluded.revoked,
        is_trial=excluded.is_trial
      WHERE ${table}.account_id=excluded.account_id AND ${table}.signed_date<excluded.signed_date
    `).bind(receipt.originalTransactionId!, receipt.transactionId!, receipt.productId!, products[receipt.productId!],
      receipt.purchaseDate!, receipt.signedDate!, receipt.expiresDate!, revoked ? 1 : 0,
      receipt.offerType === 1 && receipt.offerDiscountType === "FREE_TRIAL" ? 1 : 0, accountId).run();
    return result.meta.changes === 1;
  }

  /**
   * The plan the account holds now. An account can hold several purchases, one per original transaction: bought
   * with another Apple ID, or brought in by an automatic account merged into it. A refunded or expired one never
   * hides an active one; among active ones the most computers win, then the latest expiry.
   */
  private async activeReceipt(environment: Environment, accountId: string): Promise<ReceiptRow | null> {
    const receipts = await this.db.prepare(`SELECT seat_limit,expires_at,signed_date,revoked,product_id,is_trial
      FROM ${tables[environment]} WHERE account_id=? AND revoked=0 AND expires_at>?
      ORDER BY seat_limit DESC,expires_at DESC,purchase_date DESC,signed_date DESC`)
      .bind(accountId, this.now()).all<ReceiptRow>();
    return receipts.results.find(receipt => products[receipt.product_id] === receipt.seat_limit) ?? null;
  }

  /**
   * A production plan wins, then a sandbox plan (both keep builds up to 396 reading their grant), then the paid
   * app's purchase, then an operator's tester grant, then App Review access.
   */
  async entitlement(accountId: string): Promise<Entitlement | null> {
    for (const environment of ["production", "sandbox"] as const) {
      const receipt = await this.activeReceipt(environment, accountId);
      if (receipt) return { source: "subscription", limit: receipt.seat_limit, expiresAt: receipt.expires_at,
        revision: receipt.signed_date, productId: receipt.product_id, isTrial: receipt.is_trial === 1, environment };
    }
    const purchase = await new AppPurchases(this.db, this.now).held(accountId);
    if (purchase) return { source: "purchase", limit: null, expiresAt: LIFETIME, revision: purchase.revision };
    const beta = await this.db.prepare(`SELECT expires_at FROM account_beta_relay_grants
      WHERE account_id=? AND expires_at>? AND revoked_at IS NULL`)
      .bind(accountId, this.now()).first<{ expires_at: number }>();
    if (beta) return { source: "beta", limit: 100, expiresAt: beta.expires_at, revision: beta.expires_at };
    if (this.review.includes(accountId)) {
      return { source: "beta", limit: 100, expiresAt: this.now() + REVIEW_ACCESS_LEASE, revision: 0, review: true };
    }
    return null;
  }

  /**
   * Admits any number of the account's computers while a right holds. A computer the owner turned off stays off
   * until they turn it on again (`explicitEnable`).
   */
  async admit(accountId: string, computerId: string, explicitEnable = false): Promise<Entitlement | null> {
    if (!COMPUTER.test(computerId)) return null;
    const right = await this.entitlement(accountId);
    if (!right) return null;
    const now = this.now();
    const current = this.stillHeld(right, accountId, now);
    const expiry = Math.min(right.expiresAt, now + 5 * 60_000);
    const result = await this.db.prepare(`
      INSERT INTO managed_computers(computer_id,account_id,expires_at)
      SELECT ?,?,? WHERE ${current.sql}
        AND (?=1 OR NOT EXISTS(SELECT 1 FROM managed_computers
          WHERE computer_id=? AND account_id=? AND revoked_at IS NOT NULL))
      ON CONFLICT(computer_id) DO UPDATE SET expires_at=excluded.expires_at,revoked_at=NULL
        WHERE managed_computers.account_id=excluded.account_id
    `).bind(computerId, accountId, expiry, ...current.values, explicitEnable ? 1 : 0, computerId, accountId).run();
    return result.meta.changes === 1 ? { ...right, expiresAt: expiry } : null;
  }

  /** The same statement checks that a stored right still holds; App Review access is the server's own list. */
  private stillHeld(right: Entitlement, accountId: string, now: number): { sql: string; values: unknown[] } {
    if (right.review) return { sql: "1", values: [] };
    if (right.source === "purchase") return { sql: `EXISTS(SELECT 1 FROM account_app_purchases
      WHERE account_id=? AND recorded_at=? AND revoked_at IS NULL)`, values: [accountId, right.revision] };
    return { sql: right.source === "beta"
      ? `EXISTS(SELECT 1 FROM account_beta_relay_grants WHERE account_id=? AND expires_at=?
          AND revoked_at IS NULL AND expires_at>?)`
      : `EXISTS(SELECT 1 FROM ${tables[right.environment ?? "production"]}
          WHERE account_id=? AND signed_date=? AND revoked=0 AND expires_at>?)`,
    values: [accountId, right.revision, now] };
  }

  async release(accountId: string, computerId: string): Promise<boolean> {
    if (!COMPUTER.test(computerId)) return false;
    const result = await this.db.prepare(`
      INSERT INTO managed_computers(computer_id,account_id,expires_at,revoked_at)
      VALUES(?,?,0,?) ON CONFLICT(computer_id) DO UPDATE SET revoked_at=excluded.revoked_at
      WHERE managed_computers.account_id=excluded.account_id`)
      .bind(computerId, accountId, this.now()).run();
    return result.meta.changes === 1;
  }

  async computerStates(accountId: string, computerIds: string[]) {
    if (!computerIds.length) return new Map<string, { enabled: boolean; selected: boolean }>();
    const rows = await this.db.prepare(`SELECT computer_id,revoked_at FROM managed_computers
      WHERE account_id=? AND computer_id IN (${computerIds.map(() => "?").join(",")})`)
      .bind(accountId, ...computerIds).all<{ computer_id: string; revoked_at: number | null }>();
    return new Map(rows.results.map(row => [row.computer_id,
      { enabled: row.revoked_at === null, selected: row.revoked_at === null }]));
  }

  async selectedComputerCount(accountId: string): Promise<number> {
    const row = await this.db.prepare(`SELECT COUNT(*) AS count FROM managed_computers
      WHERE account_id=? AND revoked_at IS NULL`).bind(accountId).first<{ count: number }>();
    return row?.count ?? 0;
  }
}
