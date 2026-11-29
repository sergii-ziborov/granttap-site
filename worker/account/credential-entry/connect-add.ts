import type { D1Database } from "@cloudflare/workers-types";
import { describeClient } from "../devices/client";
import { automaticAccountSql } from "../machines";
import { credentialBoundary } from "../merge";
import { hashPassword, normalizeLogin, validPassword } from "../password-access/passwords";
import { reserveAttempts, reservePasswordAttempt } from "../password-access/rate-limit";
import { address, decided, limited, NOT_AUTOMATIC, passkeyResponse, provenMachine, refuse, UNPROVEN,
  type ConnectAnswer, type ConnectCall, type ConnectRow, type ReadyServices } from "./answers";
import { automaticAccountOf } from "./computer";

/** Add-passkey ceremonies one address may start on connect pages in fifteen minutes. */
const PASSKEY_STARTS = 30;

/**
 * The computer's automatic account gets its first credential from the connect page, when the computer proved its
 * machine ID as it published the page. Whoever holds the page can do this, as they can sign the computer in to
 * their own account: the page is shared only with the person at the computer. The computer keeps its account,
 * machine and token.
 */
export async function addPasskeyOptions(row: ConnectRow, call: ConnectCall, services: ReadyServices): Promise<ConnectAnswer> {
  const account = await ownAutomatic(row, services.db);
  if (typeof account !== "string") return account;
  if (!await reserveAttempts(services.db, [["connect-add-passkey", address(call.headers), PASSKEY_STARTS]])) {
    return limited();
  }
  const options = await services.auth.addPasskeyOptions(account);
  return options ? { status: 200, body: options } : refuse(409, NOT_AUTOMATIC);
}

export async function addPasskey(row: ConnectRow, call: ConnectCall, services: ReadyServices): Promise<ConnectAnswer> {
  const ceremony = passkeyResponse(call.body);
  if (!ceremony) return refuse(400, "Invalid passkey response.");
  const account = await ownAutomatic(row, services.db);
  if (typeof account !== "string") return account;
  // Only an add-passkey ceremony of this computer's account is accepted, never one that creates an account.
  const session = await services.auth.completeRegistration(ceremony.ceremonyId, ceremony.response,
    describeClient(call.headers, "passkey"), account);
  if (!session) return refuse(401, "The passkey could not be created. Try again.");
  return decided(row, session, { outcome: "added", machineId: row.machineId! });
}

/** The same login and password rules and limits as `POST /api/account/password/credential`. */
export async function addPassword(row: ConnectRow, call: ConnectCall, services: ReadyServices): Promise<ConnectAnswer> {
  const login = normalizeLogin(call.body.login), password = call.body.password;
  if (!login || !validPassword(password)) {
    return refuse(400, "Choose a 3–64 character login and a password of 15–128 characters.");
  }
  if (!await reservePasswordAttempt(services.db, login, address(call.headers))) return limited();
  const account = await ownAutomatic(row, services.db);
  if (typeof account !== "string") return account;
  const saved = await firstPassword(services.db, account, login, await hashPassword(password));
  if (saved === "unavailable") return refuse(409, "This login is unavailable. If it is yours, sign in with it instead.");
  if (saved === "refused") return refuse(409, NOT_AUTOMATIC);
  const session = await services.auth.createSession(account, describeClient(call.headers, "password"));
  return decided(row, session, { outcome: "added", machineId: row.machineId! });
}

/**
 * The automatic account of the computer that proved its machine ID to this request, or the refusal to answer:
 * a request naming a machine ID it did not prove (an older GrantTap, or anyone else) adds nothing to any account.
 */
async function ownAutomatic(row: ConnectRow, db: D1Database): Promise<string | ConnectAnswer> {
  const account = await automaticAccountOf(db, provenMachine(row));
  return account ?? refuse(409, row.machineId && !provenMachine(row) ? UNPROVEN : NOT_AUTOMATIC);
}

/**
 * Written only while the account is still automatic, so a second credential never comes from this page. The same
 * transaction drops what the account issued while it had none (`credentialBoundary`).
 */
async function firstPassword(db: D1Database, accountId: string, login: string,
  passwordHash: string): Promise<"saved" | "unavailable" | "refused"> {
  try {
    await db.batch([
      db.prepare(`INSERT INTO account_password_credentials(account_id,login,password_hash,updated_at)
        SELECT id,?,?,? FROM accounts WHERE id=? AND ${automaticAccountSql("accounts.id")}`)
        .bind(login, passwordHash, Date.now(), accountId),
      ...credentialBoundary(db, accountId, { sql: `EXISTS(SELECT 1 FROM account_password_credentials
        WHERE account_id=? AND password_hash=?)`, values: [accountId, passwordHash] }),
    ]);
    const saved = await db.prepare("SELECT 1 AS saved FROM account_password_credentials WHERE account_id=? AND password_hash=?")
      .bind(accountId, passwordHash).first();
    return saved ? "saved" : "refused";
  } catch (error) {
    if (error instanceof Error && /UNIQUE constraint failed: account_password_credentials\.login/.test(error.message)) {
      return "unavailable";
    }
    throw error;
  }
}
