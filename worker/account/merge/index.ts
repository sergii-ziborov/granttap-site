import type { D1Database, D1PreparedStatement } from "@cloudflare/workers-types";
import { automaticAccountSql } from "../machines";

/** A further condition the merge checks inside its own transaction, with the values it binds. */
export type MergeCondition = { sql: string; values: unknown[] };
const ALWAYS: MergeCondition = { sql: "1", values: [] };
/** The one device `nothingElseHeld` leaves out: a computer, or a phone's session (by token hash). */
export type OnlyDevice = { machineId?: string; sessionHash?: string };

/** Every condition at once. */
export function allOf(...conditions: MergeCondition[]): MergeCondition {
  return { sql: conditions.map(condition => `(${condition.sql})`).join(" AND "),
    values: conditions.flatMap(condition => condition.values) };
}

/**
 * The account holds nothing but `only`: no unrevoked computer other than `only.machineId`, no live session other
 * than `only.sessionHash`, no purchase or tester grant, no sign-in token and no web key. Whatever is decided on
 * this (a merge, a full session, a first credential from a computer) checks it again in its own transaction.
 */
export function nothingElseHeld(accountId: string, only: OnlyDevice = {}, now = Date.now()): MergeCondition {
  return { sql: `NOT EXISTS(SELECT 1 FROM account_machines WHERE account_id=? AND revoked_at IS NULL AND id<>?)
      AND NOT EXISTS(SELECT 1 FROM sessions WHERE account_id=? AND expires_at>? AND token_hash<>?)
      AND NOT EXISTS(SELECT 1 FROM account_subscriptions WHERE account_id=?)
      AND NOT EXISTS(SELECT 1 FROM account_sandbox_subscriptions WHERE account_id=?)
      AND NOT EXISTS(SELECT 1 FROM account_app_purchases WHERE account_id=?)
      AND NOT EXISTS(SELECT 1 FROM account_beta_relay_grants WHERE account_id=?)
      AND NOT EXISTS(SELECT 1 FROM account_login_tokens WHERE account_id=?)
      AND NOT EXISTS(SELECT 1 FROM account_web_keys WHERE account_id=?)`,
  values: [accountId, only.machineId ?? "", accountId, now, only.sessionHash ?? "", accountId, accountId, accountId,
    accountId, accountId, accountId] };
}

/** `nothingElseHeld` as it stands now, for the decision; the write checks it again. */
export async function holdsNothingElse(db: D1Database, accountId: string, only: OnlyDevice = {},
  now = Date.now()): Promise<boolean> {
  const condition = nothingElseHeld(accountId, only, now);
  const row = await db.prepare(`SELECT (${condition.sql}) AS alone`).bind(...condition.values).first<{ alone: number }>();
  return row?.alone === 1;
}

/**
 * Statements for the transaction that gives `accountId` its first passkey or password, or that merges it into an
 * account that has one; each runs only while `condition` holds. Nothing issued while the account had no
 * credential may act as a full session of an account that has one:
 * - every session becomes delegated, and one that never recorded its device is signed out (its first use would
 *   record it as a full session);
 * - browsers signed in by QR are signed out, because a session that never presented the credential approved them;
 * - sign-in tokens and their sessions, device invitations and QR sign-in requests are dropped.
 */
export function credentialBoundary(db: D1Database, accountId: string, condition = ALWAYS): D1PreparedStatement[] {
  const run = (sql: string, ...values: unknown[]) =>
    db.prepare(`${sql} AND (${condition.sql})`).bind(...values, ...condition.values);
  return [
    run(`DELETE FROM sessions WHERE account_id=? AND (
      token_hash NOT IN (SELECT session_hash FROM account_session_details)
      OR token_hash IN (SELECT session_hash FROM account_session_details WHERE sign_in='qr')
      OR token_hash IN (SELECT l.session_hash FROM account_login_token_sessions l
        JOIN account_login_tokens t ON t.id=l.login_token_id WHERE t.account_id=?))`, accountId, accountId),
    run(`UPDATE account_session_details SET delegated=1
      WHERE session_hash IN (SELECT token_hash FROM sessions WHERE account_id=?)`, accountId),
    run("DELETE FROM account_login_tokens WHERE account_id=?", accountId),
    run("DELETE FROM account_device_invites WHERE account_id=?", accountId),
    run("DELETE FROM account_qr_requests WHERE account_id=?", accountId),
  ];
}

/** True when the account was created by a computer for itself and has no passkey and no password yet. */
export async function isAutomatic(db: D1Database, accountId: string): Promise<boolean> {
  const row = await db.prepare(`SELECT ${automaticAccountSql("accounts.id")} AS automatic FROM accounts WHERE id=?`)
    .bind(accountId).first<{ automatic: number }>();
  return row?.automatic === 1;
}

/** The account an alias was merged into, or null when the ID was never merged away. */
export async function aliasTarget(db: D1Database, aliasId: string): Promise<string | null> {
  const row = await db.prepare("SELECT account_id FROM account_aliases WHERE alias_id=?")
    .bind(aliasId.toLowerCase()).first<{ account_id: string }>();
  return row?.account_id ?? null;
}

/** The IDs of the automatic accounts merged into `accountId`, which Apple purchases may still carry. */
export async function accountAliases(db: D1Database, accountId: string): Promise<string[]> {
  const rows = await db.prepare("SELECT alias_id FROM account_aliases WHERE account_id=?")
    .bind(accountId).all<{ alias_id: string }>();
  return rows.results.map(row => row.alias_id);
}

/**
 * Folds the automatic account `fromId` into `intoId` in one transaction and records `fromId` as an alias of
 * `intoId`. Refused (false) unless `fromId` is automatic, `intoId` exists and differs, and `condition` holds.
 * Machine IDs and tokens, session tokens and Apple receipts keep working. Into an account that has a credential,
 * `credentialBoundary` applies to what moves: nothing of the automatic account may give a full session of an
 * account whose credential it never presented.
 */
export async function mergeAccounts(db: D1Database, fromId: string, intoId: string, now = Date.now(),
  condition = ALWAYS, after: D1PreparedStatement[] = []): Promise<boolean> {
  if (fromId === intoId) return false;
  const intoAutomatic = await isAutomatic(db, intoId);
  try {
    await db.batch([...mergeStatements(db, fromId, intoId, now, intoAutomatic, condition), ...after]);
    return true;
  } catch { return false; }
}

function mergeStatements(db: D1Database, from: string, into: string, now: number, intoAutomatic: boolean,
  condition: MergeCondition): D1PreparedStatement[] {
  const run = (sql: string, ...values: unknown[]) => db.prepare(sql).bind(...values);
  const move = (table: string, ignore = false) =>
    run(`UPDATE ${ignore ? "OR IGNORE " : ""}${table} SET account_id=? WHERE account_id=?`, into, from);
  // The alias insert is the guard: a refused merge leaves account_id null, which fails the whole batch.
  const guard = run(`INSERT INTO account_aliases(alias_id,account_id,merged_at) VALUES(?,
    (SELECT target.id FROM accounts target WHERE target.id=?
      AND EXISTS(SELECT 1 FROM accounts source WHERE source.id=? AND source.id<>target.id
        AND ${automaticAccountSql("source.id")})
      AND ${automaticAccountSql("target.id")}=? AND (${condition.sql})), ?)`,
  from, into, from, intoAutomatic ? 1 : 0, ...condition.values, now);
  return [
    guard,
    move("account_aliases"),
    move("account_machines"),
    move("recovery_requests"),
    ...intoAutomatic ? [] : credentialBoundary(db, from),
    move("sessions"),
    // An installation hash includes the account ID; the app records it again on its next sign-in.
    run("DELETE FROM account_session_installations WHERE account_id=?", from),
    move("account_login_tokens"),
    move("account_device_invites"),
    move("account_qr_requests"),
    // Seats keep their order and go after every seat the target account already holds.
    run(`UPDATE managed_computers SET account_id=?,
      position=position+(SELECT COALESCE(MAX(position),0) FROM managed_computers) WHERE account_id=?`, into, from),
    move("account_subscriptions"),
    move("account_sandbox_subscriptions"),
    move("account_app_purchases"),
    move("account_testflight_transactions"),
    // One tester grant per account: the one that is active and lasts longer wins.
    run(`DELETE FROM account_beta_relay_grants WHERE account_id=? AND EXISTS(SELECT 1 FROM account_beta_relay_grants f
      WHERE f.account_id=? AND f.revoked_at IS NULL AND f.expires_at>?
        AND (account_beta_relay_grants.revoked_at IS NOT NULL OR account_beta_relay_grants.expires_at<f.expires_at))`,
    into, from, now),
    move("account_beta_relay_grants", true),
    move("subscription_retention_grants", true),
    move("subscription_cancellation_feedback", true),
    move("account_web_key_revocations", true),
    // The web key is sealed to the old account ID; it cannot be moved, only dropped.
    run("DELETE FROM account_web_keys WHERE account_id=?", from),
    run("DELETE FROM ceremonies WHERE account_id=?", from),
    run("DELETE FROM accounts WHERE id=?", from),
  ];
}

/**
 * Moves one computer, with its ID and token, into `intoId` and releases its seat in the account it leaves.
 * Its pending recovery requests belonged to that account's phones and are dropped. It is marked seen now, so
 * the new account's phones find it. It moves only while `condition` holds, and `after` runs in the same
 * transaction. True when the computer belongs to `intoId` afterwards.
 */
export async function moveMachine(db: D1Database, machineId: string, intoId: string, now = Date.now(),
  condition = ALWAYS, after: D1PreparedStatement[] = []): Promise<boolean> {
  const run = (sql: string, ...values: unknown[]) => db.prepare(sql).bind(...values);
  const moved = "EXISTS(SELECT 1 FROM account_machines WHERE id=? AND account_id=? AND revoked_at IS NULL)";
  await db.batch([
    run(`UPDATE account_machines SET account_id=?,last_seen_at=? WHERE id=? AND revoked_at IS NULL
      AND account_id<>? AND EXISTS(SELECT 1 FROM accounts WHERE id=?) AND (${condition.sql})`,
    intoId, now, machineId, intoId, intoId, ...condition.values),
    run(`DELETE FROM managed_computers WHERE computer_id=? AND account_id<>? AND ${moved}`,
      machineId, intoId, machineId, intoId),
    run(`DELETE FROM recovery_requests WHERE machine_id=? AND account_id<>? AND ${moved}`,
      machineId, intoId, machineId, intoId),
    ...after,
  ]);
  const row = await db.prepare("SELECT account_id FROM account_machines WHERE id=? AND revoked_at IS NULL")
    .bind(machineId).first<{ account_id: string }>();
  return row?.account_id === intoId;
}
