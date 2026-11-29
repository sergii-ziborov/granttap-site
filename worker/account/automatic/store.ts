import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import type { D1Database } from "@cloudflare/workers-types";
import { machineTokenHash } from "../machines";

export const GRANT = /^[A-Za-z0-9_-]{43}$/;
export const GRANT_LIFETIME_MS = 15 * 60_000;
const OPEN_GRANTS = 5;

export function grantHash(grant: string): string {
  return createHash("sha256").update(grant).digest("hex");
}

/** A keyed hash of the creating address, so a stored row never reveals it; none without a storage key. */
export function originHash(secret: Uint8Array | undefined, address: string): string | null {
  return secret ? createHmac("sha256", secret).update("automatic-account-origin\n" + address).digest("hex") : null;
}

/**
 * A new account with no passkey and no password, and this computer's machine credential in it, in one
 * transaction. The machine token is returned once; only its hash is stored.
 */
export async function createAutomaticAccount(db: D1Database, name: string, origin: string | null, now = Date.now()) {
  const accountId = randomUUID(), machineId = randomUUID();
  const machineToken = randomBytes(32).toString("base64url");
  try {
    await db.batch([
      db.prepare("INSERT INTO accounts(id,created_at) VALUES(?,?)").bind(accountId, now),
      db.prepare("INSERT INTO account_automatic(account_id,created_at,origin_hash) VALUES(?,?,?)")
        .bind(accountId, now, origin),
      db.prepare("INSERT INTO account_machines(id,account_id,display_name,token_hash,created_at) VALUES(?,?,?,?,?)")
        .bind(machineId, accountId, name, machineTokenHash(machineToken), now),
    ]);
    return { accountId, machineId, machineToken };
  } catch { return null; }
}

/**
 * What a merge of `accountId` would carry along besides one device: its unrevoked computers other than
 * `machineId`, its live sessions other than `sessionHash`, whether it holds a purchase or a tester grant, and
 * whether it holds anything else that acts for it (a sign-in token or a web key).
 */
export async function accountHoldings(db: D1Database, accountId: string,
  except: { machineId?: string; sessionHash?: string } = {}, now = Date.now()) {
  const row = await db.prepare(`SELECT
      (SELECT COUNT(*) FROM account_machines WHERE account_id=? AND revoked_at IS NULL AND id<>?) AS computers,
      (SELECT COUNT(*) FROM sessions WHERE account_id=? AND expires_at>? AND token_hash<>?) AS sessions,
      (EXISTS(SELECT 1 FROM account_subscriptions WHERE account_id=?)
        OR EXISTS(SELECT 1 FROM account_sandbox_subscriptions WHERE account_id=?)
        OR EXISTS(SELECT 1 FROM account_beta_relay_grants WHERE account_id=?)) AS purchases,
      (EXISTS(SELECT 1 FROM account_login_tokens WHERE account_id=?)
        OR EXISTS(SELECT 1 FROM account_web_keys WHERE account_id=?)) AS other`)
    .bind(accountId, except.machineId ?? "", accountId, now, except.sessionHash ?? "", accountId, accountId, accountId,
      accountId, accountId).first<{ computers: number; sessions: number; purchases: number; other: number }>();
  return { computers: row?.computers ?? 0, sessions: row?.sessions ?? 0, purchases: row?.purchases === 1,
    other: row?.other === 1 };
}

/** The account holds nothing but the one device `accountHoldings` left out. */
export function holdsNothingElse(holdings: Awaited<ReturnType<typeof accountHoldings>>): boolean {
  return !holdings.computers && !holdings.sessions && !holdings.purchases && !holdings.other;
}

/** One-use, fifteen-minute account grants a computer seals into its pairing QR. Only hashes are stored. */
export class AccountPairingGrants {
  constructor(private readonly db: D1Database, private readonly now: () => number = Date.now) {}

  /** Null when the machine is revoked or already has five open grants. */
  async mint(machineId: string): Promise<{ grant: string; expiresAt: number } | null> {
    const now = this.now();
    await this.db.prepare("DELETE FROM account_pairing_grants WHERE expires_at<=?").bind(now).run();
    const grant = randomBytes(32).toString("base64url");
    const expiresAt = now + GRANT_LIFETIME_MS;
    const result = await this.db.prepare(`INSERT INTO account_pairing_grants(grant_hash,machine_id,created_at,expires_at)
      SELECT ?,id,?,? FROM account_machines WHERE id=? AND revoked_at IS NULL
        AND (SELECT COUNT(*) FROM account_pairing_grants WHERE machine_id=? AND expires_at>?)<?`)
      .bind(grantHash(grant), now, expiresAt, machineId, machineId, now, OPEN_GRANTS).run();
    return result.meta.changes === 1 ? { grant, expiresAt } : null;
  }

  /** The machine an open grant belongs to and that machine's account now, without using the grant. */
  async open(grant: string): Promise<{ machineId: string; accountId: string } | null> {
    if (!GRANT.test(grant)) return null;
    const row = await this.db.prepare(`SELECT g.machine_id,m.account_id FROM account_pairing_grants g
      JOIN account_machines m ON m.id=g.machine_id
      WHERE g.grant_hash=? AND g.expires_at>? AND m.revoked_at IS NULL`)
      .bind(grantHash(grant), this.now()).first<{ machine_id: string; account_id: string }>();
    return row ? { machineId: row.machine_id, accountId: row.account_id } : null;
  }
}
