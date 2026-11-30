import { randomUUID } from "node:crypto";
import type { AccountStore, Ceremony, SessionRecord, StoredCredential, StoredSessionDetails } from "./auth";
import type { D1Database } from "@cloudflare/workers-types";
import type { SessionTransport } from "./devices/client";
import { automaticAccountSql } from "./machines";
import { credentialBoundary, isAutomatic, mergeAccounts, nothingElseHeld } from "./merge";

type CeremonyRow = {
  id: string; kind: Ceremony["kind"]; challenge: string;
  account_id: string | null; expires_at: number;
};
type CredentialRow = {
  id: string; account_id: string; public_key: string;
  counter: number; transports: string;
};
type SessionRow = { account_id: string; expires_at: number; linked_session: string | null;
  login_token_id: string | null; login_account: string | null; token_expiry: number | null; revoked_at: number | null;
  delegated: number | null; sign_in: string | null };
const TOUCH_MS = 5 * 60_000;

export class D1AccountStore implements AccountStore {
  /** `client`: what this request's way of carrying its session says about the device, if anything. */
  constructor(private readonly db: D1Database, private readonly client: SessionTransport | null = null) {}

  async saveCeremony(row: Ceremony) {
    await this.db.prepare("INSERT INTO ceremonies(id,kind,challenge,account_id,expires_at) VALUES(?,?,?,?,?)")
      .bind(row.id, row.kind, row.challenge, row.accountId, row.expiresAt).run();
  }

  async consumeCeremony(id: string): Promise<Ceremony | null> {
    const row = await this.db.prepare("DELETE FROM ceremonies WHERE id=? RETURNING id,kind,challenge,account_id,expires_at")
      .bind(id).first<CeremonyRow>();
    return row && { id: row.id, kind: row.kind, challenge: row.challenge,
      accountId: row.account_id, expiresAt: row.expires_at };
  }

  async createAccount(accountId: string, credential: StoredCredential): Promise<boolean> {
    try {
      await this.db.batch([
        this.db.prepare("INSERT INTO accounts(id,created_at) VALUES(?,?)")
          .bind(accountId, Date.now()),
        this.db.prepare("INSERT INTO passkeys(id,account_id,public_key,counter,transports) VALUES(?,?,?,?,?)")
          .bind(credential.id, accountId, Buffer.from(credential.publicKey).toString("base64url"),
            credential.counter, JSON.stringify(credential.transports ?? [])),
      ]);
      return true;
    } catch { return false; }
  }

  async automatic(accountId: string): Promise<boolean> {
    return isAutomatic(this.db, accountId);
  }

  /**
   * Only while the account is automatic: a passkey added later goes to an account that has a credential. The
   * same transaction drops what the account issued while it had none (`credentialBoundary`); the session made for
   * the passkey afterwards is then the account's only full one. With `onlyComputer` (a computer's connect page) the
   * passkey is added only while the account holds nothing but that computer.
   */
  async addPasskey(accountId: string, credential: StoredCredential, onlyComputer?: string): Promise<boolean> {
    const alone = onlyComputer ? nothingElseHeld(accountId, { machineId: onlyComputer }) : { sql: "1", values: [] };
    try {
      await this.db.batch([
        this.db.prepare(`INSERT INTO passkeys(id,account_id,public_key,counter,transports)
          SELECT ?,id,?,?,? FROM accounts WHERE id=? AND ${automaticAccountSql("accounts.id")} AND (${alone.sql})`)
          .bind(credential.id, Buffer.from(credential.publicKey).toString("base64url"), credential.counter,
            JSON.stringify(credential.transports ?? []), accountId, ...alone.values),
        ...credentialBoundary(this.db, accountId,
          { sql: "EXISTS(SELECT 1 FROM passkeys WHERE id=? AND account_id=?)", values: [credential.id, accountId] }),
      ]);
      const added = await this.db.prepare("SELECT 1 AS added FROM passkeys WHERE id=? AND account_id=?")
        .bind(credential.id, accountId).first();
      return !!added;
    } catch { return false; }
  }

  /** The replaced session must still be in the automatic account when the merge runs. */
  async mergeAutomatic(fromId: string, intoId: string, replaced: string): Promise<boolean> {
    return mergeAccounts(this.db, fromId, intoId, Date.now(),
      { sql: "EXISTS(SELECT 1 FROM sessions WHERE token_hash=? AND account_id=?)", values: [replaced, fromId] },
      [this.db.prepare("DELETE FROM sessions WHERE token_hash=?").bind(replaced)]);
  }

  async credential(id: string): Promise<StoredCredential | null> {
    const row = await this.db.prepare("SELECT id,account_id,public_key,counter,transports FROM passkeys WHERE id=?")
      .bind(id).first<CredentialRow>();
    return row && { id: row.id, accountId: row.account_id,
      publicKey: new Uint8Array(Buffer.from(row.public_key, "base64url")),
      counter: row.counter, transports: JSON.parse(row.transports) as string[] };
  }

  async updateCounter(id: string, previous: number, counter: number): Promise<boolean> {
    if (counter !== 0 && counter <= previous) return false;
    const result = await this.db.prepare("UPDATE passkeys SET counter=? WHERE id=? AND counter=?")
      .bind(counter, id, previous).run();
    return result.meta.changes === 1;
  }

  async saveSession(hash: string, accountId: string, expiresAt: number) {
    await this.db.prepare("INSERT INTO sessions(token_hash,account_id,expires_at) VALUES(?,?,?)")
      .bind(hash, accountId, expiresAt).run();
  }

  async session(hash: string): Promise<SessionRecord | null> {
    const row = await this.db.prepare("SELECT s.account_id,s.expires_at,l.session_hash AS linked_session,"
      + "t.id AS login_token_id,t.account_id AS login_account,t.expires_at AS token_expiry,t.revoked_at,"
      + "d.delegated,d.sign_in "
      + "FROM sessions s LEFT JOIN account_login_token_sessions l ON l.session_hash=s.token_hash "
      + "LEFT JOIN account_login_tokens t ON t.id=l.login_token_id "
      + "LEFT JOIN account_session_details d ON d.session_hash=s.token_hash WHERE s.token_hash=?")
      .bind(hash).first<SessionRow>();
    if (!row || row.linked_session && (!row.login_token_id || row.revoked_at !== null
      || row.login_account !== row.account_id || row.token_expiry === null)) return null;
    return { accountId: row.account_id, expiresAt: Math.min(row.expires_at, row.token_expiry ?? row.expires_at),
      ...(row.login_token_id ? { loginTokenId: row.login_token_id } : {}),
      ...(row.delegated === 1 ? { delegated: true } : {}), ...(row.sign_in ? { signIn: row.sign_in } : {}) };
  }

  async saveSessionDetails(hash: string, details: StoredSessionDetails) {
    await this.db.prepare("INSERT INTO account_session_details(session_hash,id,kind,name,sign_in,delegated,created_at,last_seen_at) "
      + "VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(session_hash) DO UPDATE SET kind=excluded.kind,name=excluded.name,"
      + "sign_in=excluded.sign_in,delegated=excluded.delegated,created_at=excluded.created_at")
      .bind(hash, details.id, details.kind, details.name, details.signIn, details.delegated ? 1 : 0,
        details.createdAt, details.createdAt).run();
  }

  /**
   * Older sessions gain an identity on first use, so every device can be listed and signed out. One whose kind
   * is unknown takes it from how it is used: an app's bearer or a browser's cookie.
   */
  async touchSession(hash: string, now: number) {
    await this.db.prepare("INSERT INTO account_session_details(session_hash,id,kind,name,sign_in,delegated,created_at,last_seen_at) "
      + "VALUES(?,?,?,?,NULL,0,NULL,?) ON CONFLICT(session_hash) DO UPDATE SET last_seen_at=excluded.last_seen_at,"
      + "kind=CASE WHEN kind='unknown' THEN excluded.kind ELSE kind END,"
      + "name=CASE WHEN kind='unknown' THEN excluded.name ELSE name END "
      + "WHERE last_seen_at IS NULL OR last_seen_at<? OR (kind='unknown' AND excluded.kind<>'unknown')")
      .bind(hash, randomUUID(), this.client?.kind ?? "unknown", this.client?.name ?? "Signed-in device", now, now - TOUCH_MS).run();
  }

  async removeSession(hash: string) {
    await this.db.prepare("DELETE FROM sessions WHERE token_hash=?").bind(hash).run();
  }

  async deleteAccount(accountId: string) {
    await this.db.batch([
      this.db.prepare("DELETE FROM sessions WHERE account_id=?").bind(accountId),
      this.db.prepare("DELETE FROM passkeys WHERE account_id=?").bind(accountId),
      this.db.prepare("DELETE FROM accounts WHERE id=?").bind(accountId),
    ]);
  }
}
