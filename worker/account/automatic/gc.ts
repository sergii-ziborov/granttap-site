import type { D1Database } from "@cloudflare/workers-types";
import { automaticAccountSql } from "../machines";

const IDLE_MS = 30 * 86_400_000;

/**
 * Part of the periodic purge: drops expired pairing grants, and deletes automatic accounts that are at least
 * 30 days old with no credential, no Apple receipt, no live tester grant, no live sign-in token, no live session
 * and no computer seen in 30 days. At most `limit` accounts per run. Deleting an account removes its computers'
 * tokens; such a computer creates a new automatic account the next time it shows a pairing QR. Returns how many
 * accounts were deleted.
 */
export async function purgeAutomaticAccounts(db: D1Database, now = Date.now(), limit = 200): Promise<number> {
  const cutoff = now - IDLE_MS;
  await db.prepare("DELETE FROM account_pairing_grants WHERE expires_at<=?").bind(now).run();
  const result = await db.prepare(`DELETE FROM accounts WHERE id IN (
    SELECT a.account_id FROM account_automatic a WHERE a.created_at<=? AND ${automaticAccountSql("a.account_id")}
      AND NOT EXISTS(SELECT 1 FROM account_subscriptions WHERE account_id=a.account_id)
      AND NOT EXISTS(SELECT 1 FROM account_sandbox_subscriptions WHERE account_id=a.account_id)
      AND NOT EXISTS(SELECT 1 FROM account_app_purchases WHERE account_id=a.account_id)
      AND NOT EXISTS(SELECT 1 FROM account_beta_relay_grants WHERE account_id=a.account_id
        AND revoked_at IS NULL AND expires_at>?)
      AND NOT EXISTS(SELECT 1 FROM account_login_tokens WHERE account_id=a.account_id
        AND revoked_at IS NULL AND expires_at>?)
      AND NOT EXISTS(SELECT 1 FROM sessions WHERE account_id=a.account_id AND expires_at>?)
      AND NOT EXISTS(SELECT 1 FROM account_machines WHERE account_id=a.account_id AND revoked_at IS NULL
        AND COALESCE(last_seen_at,created_at)>?)
    ORDER BY a.created_at LIMIT ?)`).bind(cutoff, now, now, now, cutoff, limit).run();
  return result.meta.changes;
}
