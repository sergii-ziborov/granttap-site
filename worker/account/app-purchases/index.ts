import { createHash } from "node:crypto";
import type { D1Database } from "@cloudflare/workers-types";
import type { AppTransaction } from "@apple/app-store-server-library";

export const APP_BUNDLE_ID = "com.ziborov.granttap";
export const APP_APPLE_ID = 6809739366;
/** A paid download does not expire; this far-future instant keeps the entitlement's shape for its readers. */
export const LIFETIME = 253_402_300_799_000;

const finite = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) > 0;
export type AppPurchaseOutcome = "accepted" | "other-account" | "invalid";

/** Only the authenticated API may call `accept`, and only with an app transaction Apple's signature verified. */
export class AppPurchases {
  constructor(private readonly db: D1Database, private readonly now: () => number = Date.now) {}

  /**
   * Records a production app transaction of GrantTap for the account. An app transaction belongs to the first
   * account that brings it (and to the account that account is merged into); another account cannot reuse it.
   * Without Apple's `appTransactionId` the signed data itself identifies it.
   */
  async accept(accountId: string, purchase: AppTransaction, signed: string): Promise<AppPurchaseOutcome> {
    if (purchase.bundleId !== APP_BUNDLE_ID || purchase.appAppleId !== APP_APPLE_ID
      || purchase.receiptType !== "Production" || !finite(purchase.originalPurchaseDate)
      || !finite(purchase.receiptCreationDate) || purchase.receiptCreationDate > this.now() + 60_000) return "invalid";
    const id = purchase.appTransactionId || `jws:${createHash("sha256").update(signed).digest("hex")}`;
    await this.db.prepare(`INSERT INTO account_app_purchases(app_transaction_id,account_id,original_purchase_date,
        receipt_created_at,recorded_at) SELECT ?,id,?,?,? FROM accounts WHERE id=?
      ON CONFLICT(app_transaction_id) DO UPDATE SET receipt_created_at=MAX(receipt_created_at,excluded.receipt_created_at)
        WHERE account_app_purchases.account_id=excluded.account_id`)
      .bind(id, purchase.originalPurchaseDate, purchase.receiptCreationDate, this.now(), accountId).run();
    const owner = await this.db.prepare("SELECT account_id FROM account_app_purchases WHERE app_transaction_id=?")
      .bind(id).first<{ account_id: string }>();
    if (!owner) return "invalid";
    return owner.account_id.toLowerCase() === accountId.toLowerCase() ? "accepted" : "other-account";
  }

  /** The account's purchase, if it has one: `revision` is when it was first recorded. */
  async held(accountId: string): Promise<{ revision: number } | null> {
    const row = await this.db.prepare(`SELECT recorded_at FROM account_app_purchases
      WHERE account_id=? AND revoked_at IS NULL ORDER BY recorded_at LIMIT 1`)
      .bind(accountId).first<{ recorded_at: number }>();
    return row ? { revision: row.recorded_at } : null;
  }
}
