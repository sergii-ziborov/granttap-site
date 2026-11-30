import type { D1Database } from "@cloudflare/workers-types";
import { describeClient } from "../devices/client";
import { automaticAccountSql } from "../machines";
import { credentialBoundary, nothingElseHeld } from "../merge";
import { hashPassword, normalizeLogin, validPassword } from "../password-access/passwords";
import { reserveAttempts, reservePasswordAttempt } from "../password-access/rate-limit";
import { address, decided, HAS_DEVICES, limited, NOT_AUTOMATIC, passkeyResponse, provenMachine, refuse, UNPROVEN,
  type ConnectAnswer, type ConnectCall, type ConnectRow, type ReadyServices } from "./answers";
import { automaticAccountOf } from "./computer";

/** Add-passkey ceremonies one address may start on connect pages in fifteen minutes. */
const PASSKEY_STARTS = 30;
/** The computer's automatic account, which holds nothing but this computer. */
type Own = { accountId: string; machineId: string };

/**
 * The computer's automatic account gets its first credential from the connect page, when the computer proved its
 * machine ID as it published the page and the account holds nothing but that computer. Whoever holds the page can
 * do this, as they can sign the computer in to their own account: the page is shared only with the person at the
 * computer. An account that also holds a phone, another computer or a purchase gets its first credential on its
 * phone instead: a computer's page never makes itself the only full sign-in of an account with more in it.
 */
export async function addPasskeyOptions(row: ConnectRow, call: ConnectCall, services: ReadyServices): Promise<ConnectAnswer> {
  const own = await ownAutomatic(row, services.db);
  if (!("accountId" in own)) return own;
  if (!await reserveAttempts(services.db, [["connect-add-passkey", address(call.headers), PASSKEY_STARTS]])) {
    return limited();
  }
  const options = await services.auth.addPasskeyOptions(own.accountId);
  return options ? { status: 200, body: options } : refuse(409, NOT_AUTOMATIC);
}

export async function addPasskey(row: ConnectRow, call: ConnectCall, services: ReadyServices): Promise<ConnectAnswer> {
  const ceremony = passkeyResponse(call.body);
  if (!ceremony) return refuse(400, "Invalid passkey response.");
  const own = await ownAutomatic(row, services.db);
  if (!("accountId" in own)) return own;
  // Only an add-passkey ceremony of this computer's account is accepted, never one that creates an account, and
  // only while the account still holds nothing but this computer.
  const session = await services.auth.completeRegistration(ceremony.ceremonyId, ceremony.response,
    describeClient(call.headers, "passkey"), own.accountId, own.machineId);
  if (!session) return refuse(401, "The passkey could not be created. Try again.");
  return decided(row, session, { outcome: "added", machineId: own.machineId });
}

/** The same login and password rules and limits as `POST /api/account/password/credential`. */
export async function addPassword(row: ConnectRow, call: ConnectCall, services: ReadyServices): Promise<ConnectAnswer> {
  const login = normalizeLogin(call.body.login), password = call.body.password;
  if (!login || !validPassword(password)) {
    return refuse(400, "Choose a 3–64 character login and a password of 15–128 characters.");
  }
  if (!await reservePasswordAttempt(services.db, login, address(call.headers))) return limited();
  const own = await ownAutomatic(row, services.db);
  if (!("accountId" in own)) return own;
  const saved = await firstPassword(services.db, own, login, await hashPassword(password));
  if (saved === "unavailable") return refuse(409, "This login is unavailable. If it is yours, sign in with it instead.");
  if (saved === "refused") return refuse(409, NOT_AUTOMATIC);
  const session = await services.auth.createSession(own.accountId, describeClient(call.headers, "password"));
  return decided(row, session, { outcome: "added", machineId: own.machineId });
}

/**
 * The automatic account of the computer that proved its machine ID to this request, when it holds nothing but
 * that computer, or the refusal to answer: a request naming a machine ID it did not prove (an older GrantTap, or
 * anyone else) adds nothing to any account, and an account with more in it answers `409 account_has_devices`.
 */
async function ownAutomatic(row: ConnectRow, db: D1Database): Promise<Own | ConnectAnswer> {
  const machineId = provenMachine(row), account = await automaticAccountOf(db, machineId);
  if (!account || !machineId) return refuse(409, row.machineId && !machineId ? UNPROVEN : NOT_AUTOMATIC);
  return account.alone ? { accountId: account.accountId, machineId }
    : { status: 409, body: { code: "account_has_devices", error: HAS_DEVICES } };
}

/**
 * Written only while the account is still automatic and holds nothing but this computer, so a second credential
 * never comes from this page and a phone that joined meanwhile keeps the account. The same transaction drops
 * what the account issued while it had none (`credentialBoundary`).
 */
async function firstPassword(db: D1Database, own: Own, login: string,
  passwordHash: string): Promise<"saved" | "unavailable" | "refused"> {
  const alone = nothingElseHeld(own.accountId, { machineId: own.machineId });
  try {
    await db.batch([
      db.prepare(`INSERT INTO account_password_credentials(account_id,login,password_hash,updated_at)
        SELECT id,?,?,? FROM accounts WHERE id=? AND ${automaticAccountSql("accounts.id")} AND (${alone.sql})`)
        .bind(login, passwordHash, Date.now(), own.accountId, ...alone.values),
      ...credentialBoundary(db, own.accountId, { sql: `EXISTS(SELECT 1 FROM account_password_credentials
        WHERE account_id=? AND password_hash=?)`, values: [own.accountId, passwordHash] }),
    ]);
    const saved = await db.prepare("SELECT 1 AS saved FROM account_password_credentials WHERE account_id=? AND password_hash=?")
      .bind(own.accountId, passwordHash).first();
    return saved ? "saved" : "refused";
  } catch (error) {
    if (error instanceof Error && /UNIQUE constraint failed: account_password_credentials\.login/.test(error.message)) {
      return "unavailable";
    }
    throw error;
  }
}
