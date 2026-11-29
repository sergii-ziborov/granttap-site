import { randomBytes, randomUUID } from "node:crypto";
import type { D1Database } from "@cloudflare/workers-types";
import { tokenHash, type AccountAuth, type SessionRecord } from "../auth";
import { isNativeClient } from "../devices/client";
import { bearerToken, boundedJSON, clientAddress, json } from "../http";
import { automaticAccountSql } from "../machines";
import { isAutomatic, mergeAccounts, moveMachine } from "../merge";
import { addressKeys, reserveAttempts } from "../password-access/rate-limit";
import { accountHoldings, AccountPairingGrants, GRANT, grantHash, holdsNothingElse } from "./store";

/** Every session lives this long, as `AccountAuth` creates them. */
const SESSION_MS = 30 * 24 * 60 * 60_000;
type Held = { grant: string; machineId: string; accountId: string };

const expired = () => json(410, { code: "grant_expired",
  error: "This pairing QR expired or was already used. Show a new QR on the computer." });

/**
 * `POST /api/account/pairing-grants/redeem`: the phone that opened the QR's sealed payload hands its grant
 * here, with its own session if it has one, and `confirm: true` once the person agreed to move its account.
 * The grant is used only when the answer is a success.
 */
export async function redeemPairingGrant(request: Request, db: D1Database, auth: AccountAuth): Promise<Response> {
  if (!isNativeClient(request.headers)) {
    return json(403, { code: "native_only", error: "Open this pairing QR in the GrantTap app." });
  }
  const body = await boundedJSON(request), grant = body?.grant;
  if (typeof grant !== "string" || !GRANT.test(grant)) return json(400, { code: "invalid", error: "Invalid pairing grant." });
  let phone: SessionRecord | null = null;
  if (request.headers.has("authorization")) {
    phone = await auth.sessionInfo(bearerToken(request));
    if (!phone) return json(401, { code: "sign_in_required", error: "This GrantTap sign-in is no longer valid." });
  }
  const address = addressKeys(clientAddress(request) ?? "unavailable").host;
  if (!await reserveAttempts(db, [["pairing-redeem", address, 60]])) {
    return json(429, { code: "rate_limited", error: "Too many pairing QRs from this network. Try again later." },
      { "retry-after": "900" });
  }
  // A race with another scan or a merge makes a write find nothing; the second look sees the new state.
  for (let attempt = 0; attempt < 2; attempt++) {
    const answer = await decide(db, grant, phone, body?.confirm === true);
    if (answer) return answer;
  }
  return json(503, { code: "unavailable", error: "Pairing sign-in is busy. Try again in a moment." });
}

async function decide(db: D1Database, grant: string, phone: SessionRecord | null,
  confirmed: boolean): Promise<Response | null> {
  const opened = await new AccountPairingGrants(db).open(grant);
  if (!opened) return expired();
  const held = { grant, ...opened };
  const computerAutomatic = await isAutomatic(db, held.accountId);
  if (!phone) return join(db, held, computerAutomatic);
  if (phone.accountId === held.accountId) return same(db, held, computerAutomatic);
  const phoneAutomatic = await isAutomatic(db, phone.accountId);
  if (!computerAutomatic && !phoneAutomatic) {
    return json(409, { code: "different_account", accountId: held.accountId,
      error: "This computer is signed in to another GrantTap account." });
  }
  // A sign-in token, a browser signed in by QR and a phone that joined by a QR never presented a credential.
  if (phone.loginTokenId || phone.delegated) {
    return json(403, { code: "full_session_required",
      error: "Sign in to GrantTap with your passkey or password to join these accounts." });
  }
  // When both are automatic, the computer's account joins the phone's.
  return computerAutomatic ? computerJoins(db, held, phone.accountId) : phoneJoins(db, held, phone.accountId, confirmed);
}

/**
 * The computer's automatic account joins the phone's account. When it holds nothing but this computer it is
 * merged and gone. Otherwise only this computer moves: whoever scans a QR they saw must not receive the
 * account's other computers, phones or purchases.
 */
async function computerJoins(db: D1Database, held: Held, into: string): Promise<Response | null> {
  const sole = holdsNothingElse(await accountHoldings(db, held.accountId, { machineId: held.machineId }));
  const use = db.prepare(`DELETE FROM account_pairing_grants WHERE grant_hash=?
    AND EXISTS(SELECT 1 FROM account_machines WHERE id=? AND account_id=? AND revoked_at IS NULL)`)
    .bind(grantHash(held.grant), held.machineId, into);
  const joined = sole ? await mergeAccounts(db, held.accountId, into, Date.now(), heldBy(held), [use])
    : await moveMachine(db, held.machineId, into, Date.now(), heldBy(held), [use]);
  return joined ? joinedAnswer(db, "computer_joined", into, held) : null;
}

/**
 * The phone's automatic account joins the computer's credentialed account. A merge cannot be undone and Apple
 * keeps a purchase bound to the merged account's ID, so when the phone's account holds a computer or a purchase
 * the phone asks first: 409 `confirm_merge` leaves the grant open for the same redemption with `confirm: true`.
 */
async function phoneJoins(db: D1Database, held: Held, from: string, confirmed: boolean): Promise<Response | null> {
  const holdings = await accountHoldings(db, from);
  if (!confirmed && (holdings.computers || holdings.purchases)) {
    return json(409, { code: "confirm_merge", accountId: held.accountId, machineId: held.machineId,
      computers: holdings.computers, subscription: holdings.purchases,
      error: "Move this phone's GrantTap account, with its subscription and computers, into this computer's account?" });
  }
  const merged = await mergeAccounts(db, from, held.accountId, Date.now(), heldBy(held),
    [db.prepare("DELETE FROM account_pairing_grants WHERE grant_hash=?").bind(grantHash(held.grant))]);
  return merged ? joinedAnswer(db, "phone_joined", held.accountId, held) : null;
}

async function joinedAnswer(db: D1Database, outcome: string, accountId: string, held: Held) {
  return json(200, { outcome, accountId, machineId: held.machineId, automatic: await isAutomatic(db, accountId) });
}

/** The grant is still open and its machine is still in the account the decision was made for. */
function heldBy(held: Held) {
  return { sql: `EXISTS(SELECT 1 FROM account_pairing_grants g JOIN account_machines m ON m.id=g.machine_id
    WHERE g.grant_hash=? AND g.expires_at>? AND g.machine_id=? AND m.account_id=? AND m.revoked_at IS NULL)`,
  values: [grantHash(held.grant), Date.now(), held.machineId, held.accountId] };
}

async function same(db: D1Database, held: Held, automatic: boolean): Promise<Response | null> {
  const used = await db.prepare(`DELETE FROM account_pairing_grants WHERE grant_hash=? AND expires_at>?
    AND EXISTS(SELECT 1 FROM account_machines WHERE id=machine_id AND account_id=? AND revoked_at IS NULL)
    RETURNING machine_id`).bind(grantHash(held.grant), Date.now(), held.accountId).first<{ machine_id: string }>();
  return used ? json(200, { outcome: "same", accountId: held.accountId, machineId: held.machineId, automatic }) : null;
}

/**
 * A phone with no session signs in to the computer's account (sign-in `pairing`). The session is full only while
 * that account is automatic and holds nothing but this computer. Otherwise it is delegated: a computer never
 * mints a full session of an account with a credential, whoever scans a QR they saw does not receive the owner's
 * other devices or subscription, and a delegated session cannot reach the account's other computers, sign
 * devices out, delete the account or read its web key (`isLimitedSession`).
 * The session and the use of the grant are one transaction, guarded by the state the decision saw.
 */
async function join(db: D1Database, held: Held, automatic: boolean): Promise<Response | null> {
  const full = automatic && holdsNothingElse(await accountHoldings(db, held.accountId, { machineId: held.machineId }));
  const token = randomBytes(32).toString("base64url"), hash = tokenHash(token), now = Date.now();
  await db.batch([
    db.prepare(`INSERT INTO sessions(token_hash,account_id,expires_at)
      SELECT ?,m.account_id,? FROM account_pairing_grants g JOIN account_machines m ON m.id=g.machine_id
      WHERE g.grant_hash=? AND g.expires_at>? AND m.account_id=? AND m.revoked_at IS NULL
        AND ${automaticAccountSql("m.account_id")}=?`)
      .bind(hash, now + SESSION_MS, grantHash(held.grant), now, held.accountId, automatic ? 1 : 0),
    // Redemption is native only, so the device is the app, named as `describeClient` names it.
    db.prepare(`INSERT INTO account_session_details(session_hash,id,kind,name,sign_in,delegated,created_at,last_seen_at)
      SELECT token_hash,?,'app','GrantTap app','pairing',?,?,? FROM sessions WHERE token_hash=?`)
      .bind(randomUUID(), full ? 0 : 1, now, now, hash),
    db.prepare("DELETE FROM account_pairing_grants WHERE grant_hash=? AND EXISTS(SELECT 1 FROM sessions WHERE token_hash=?)")
      .bind(grantHash(held.grant), hash),
  ]);
  const created = await db.prepare("SELECT 1 AS found FROM sessions WHERE token_hash=?").bind(hash).first();
  return created ? json(200, { outcome: "joined", accountId: held.accountId, machineId: held.machineId,
    automatic, delegated: !full, token }) : null;
}
