// @vitest-environment node
import { describe, expect, it } from "vitest";
import { AccountDeviceInvites } from "../../device-invites";
import { aliasTarget, isAutomatic, mergeAccounts } from "..";
import { hash, mergeFixture } from "./fixture";

const phoneKey = Buffer.alloc(32, 9).toString("base64url");

/** An automatic account with a row in every table that holds an account ID. */
async function fullAccount(f: ReturnType<typeof mergeFixture>, into: string) {
  const from = f.account("automatic");
  const first = (await f.machines.register(from, "First"))!, second = (await f.machines.register(from, "Second"))!;
  const recovery = (await f.machines.open(from, first.id, phoneKey))!;
  f.sql("INSERT INTO account_machine_endpoints(machine_id,room,public_key,updated_at) VALUES(?,?,?,0)",
    first.id, "fixture-room", Buffer.alloc(32, 1).toString("base64"));
  f.sql("INSERT INTO account_pairing_grants(grant_hash,machine_id,created_at,expires_at) VALUES('grant',?,0,?)", first.id, Date.now() + 60_000);
  const full = await f.session(from), bare = await f.session(from, false);
  f.sql("INSERT INTO account_session_installations(session_hash,account_id,installation_hash) VALUES(?,?,'install')", hash(full), from);
  f.sql(`INSERT INTO account_login_tokens(id,account_id,token_hash,name,created_at,expires_at,max_uses)
    VALUES('login-token',?,'token-hash','Reviewer',0,?,5)`, from, Date.now() + 60_000);
  const limited = await f.session(from);
  f.sql("UPDATE account_session_details SET sign_in='token',delegated=1 WHERE session_hash=?", hash(limited));
  f.sql("INSERT INTO account_login_token_sessions(session_hash,login_token_id) VALUES(?,'login-token')", hash(limited));
  const browser = await f.session(from);
  f.sql("UPDATE account_session_details SET kind='browser',sign_in='qr',delegated=1 WHERE session_hash=?", hash(browser));
  await new AccountDeviceInvites(f.db).issue(from);
  f.sql(`INSERT INTO account_qr_requests(id,code_hash,secret_hash,browser_key,purpose,account_id,browser_name,browser_os,status,created_at,expires_at)
    VALUES('qr','code','secret',?,'key',?,'Chrome','macOS','waiting',0,?)`, phoneKey, from, Date.now() + 60_000);
  f.seat(first.id, from); f.seat(second.id, from); f.seat("into-computer", into);
  for (const table of ["account_subscriptions", "account_sandbox_subscriptions"]) {
    f.sql(`INSERT INTO ${table}(original_id,account_id,transaction_id,product_id,seat_limit,purchase_date,signed_date,expires_at)
      VALUES(?,?,'t','p',2,0,0,0)`, `${table}-original`, from);
  }
  f.sql("INSERT INTO account_beta_relay_grants(account_id,expires_at) VALUES(?,1),(?,2)", from, into);
  f.sql("INSERT INTO subscription_retention_grants(account_id,product_id,nonce,signed_at,expires_at) VALUES(?,'p','n',0,0)", from);
  f.sql("INSERT INTO subscription_cancellation_feedback(account_id,feedback_id,reason,encrypted_comment,created_at) VALUES(?,'f','other','x',0)", from);
  f.sql("INSERT INTO account_testflight_transactions(app_transaction_id,account_id,expires_at) VALUES('apple',?,0)", from);
  f.sql(`INSERT INTO account_app_purchases(app_transaction_id,account_id,original_purchase_date,receipt_created_at,recorded_at)
    VALUES('paid',?,1,1,1)`, from);
  f.sql("INSERT INTO account_web_keys(account_id,encrypted_bundle,computers,stored_from,created_at) VALUES(?,'sealed','[]','phone',0)", from);
  f.sql("INSERT INTO account_web_key_revocations(account_id,public_key,revoked_at) VALUES(?,'shared',0),(?,'own',0),(?,'shared',0)", from, from, into);
  f.sql("INSERT INTO ceremonies(id,kind,challenge,account_id,expires_at) VALUES('ceremony','add-passkey','c',?,?)", from, Date.now() + 60_000);
  const earlier = f.account("plain");
  f.sql("INSERT INTO account_aliases(alias_id,account_id,merged_at) VALUES(?,?,0)", earlier, from);
  f.sql("DELETE FROM accounts WHERE id=?", earlier);
  return { from, first, second, recovery, full, bare, limited, browser, earlier };
}

const owned = (f: ReturnType<typeof mergeFixture>, table: string, account: string) =>
  Number((f.one(`SELECT COUNT(*) AS count FROM ${table} WHERE account_id=?`, account) as { count: number }).count);

describe("merging an automatic account", () => {
  it("moves every account-owned row into an account with a credential and keeps tokens working", async () => {
    const f = mergeFixture();
    const into = f.account("passkey");
    const p = await fullAccount(f, into);
    expect(await mergeAccounts(f.db, p.from, into, 5_000)).toBe(true);

    expect(f.one("SELECT COUNT(*) AS count FROM accounts WHERE id=?", p.from)).toEqual({ count: 0 });
    expect(f.all("SELECT alias_id,account_id,merged_at FROM account_aliases ORDER BY merged_at")).toEqual([
      { alias_id: p.earlier, account_id: into, merged_at: 0 }, { alias_id: p.from, account_id: into, merged_at: 5_000 }]);
    expect(await aliasTarget(f.db, p.from.toUpperCase())).toBe(into);
    for (const machine of [p.first, p.second]) {
      expect(await f.machines.identity(machine.machineToken)).toEqual({ accountId: into, machineId: machine.id, automatic: false });
    }
    expect(await f.machines.status(into, p.recovery.id)).toBe("pending");
    expect(f.one("SELECT COUNT(*) AS count FROM account_machine_endpoints")).toEqual({ count: 1 });
    expect(f.one("SELECT machine_id FROM account_pairing_grants")).toEqual({ machine_id: p.first.id });

    // Sessions follow, but only as delegated ones; a session that never recorded its device, a browser signed in
    // by QR and a sign-in token's session are signed out, and the sign-in tokens are gone.
    expect(await f.auth.sessionInfo(p.full)).toMatchObject({ accountId: into, delegated: true });
    expect(await f.auth.canManageCredentials(p.full)).toBe(false);
    expect(await f.auth.sessionInfo(p.bare)).toBeNull();
    expect(await f.auth.sessionInfo(p.limited)).toBeNull();
    expect(await f.auth.sessionInfo(p.browser)).toBeNull();
    expect(f.one("SELECT COUNT(*) AS count FROM account_login_tokens")).toEqual({ count: 0 });
    expect(f.one("SELECT COUNT(*) AS count FROM account_session_installations")).toEqual({ count: 0 });
    expect(owned(f, "account_device_invites", into)).toBe(0);
    expect(f.one("SELECT COUNT(*) AS count FROM account_qr_requests")).toEqual({ count: 0 });

    expect(f.all("SELECT computer_id,account_id FROM managed_computers ORDER BY position")).toEqual([
      { computer_id: "into-computer", account_id: into }, { computer_id: p.first.id, account_id: into },
      { computer_id: p.second.id, account_id: into }]);
    for (const table of ["account_subscriptions", "account_sandbox_subscriptions", "subscription_retention_grants",
      "subscription_cancellation_feedback", "account_testflight_transactions", "account_app_purchases",
      "recovery_requests"]) {
      expect(owned(f, table, into), table).toBe(1);
    }
    expect(f.all("SELECT account_id,expires_at FROM account_beta_relay_grants")).toEqual([{ account_id: into, expires_at: 2 }]);
    expect(f.all("SELECT public_key FROM account_web_key_revocations WHERE account_id=? ORDER BY public_key", into))
      .toEqual([{ public_key: "own" }, { public_key: "shared" }]);
    expect(f.one("SELECT COUNT(*) AS count FROM account_web_keys")).toEqual({ count: 0 });
    expect(f.one("SELECT COUNT(*) AS count FROM ceremonies")).toEqual({ count: 0 });
    expect(f.one("SELECT COUNT(*) AS count FROM account_automatic")).toEqual({ count: 0 });
    expect(await isAutomatic(f.db, into)).toBe(false);
  });

  it("keeps full sessions, invitations and QR requests when both accounts are automatic", async () => {
    const f = mergeFixture();
    const into = f.account("automatic");
    const p = await fullAccount(f, into);
    expect(await mergeAccounts(f.db, p.from, into)).toBe(true);
    expect(await f.auth.canManageCredentials(p.full)).toBe(true);
    expect(await f.auth.accountForToken(p.bare)).toBe(into);
    expect(owned(f, "account_device_invites", into)).toBe(1);
    expect(owned(f, "account_qr_requests", into)).toBe(1);
    expect(await isAutomatic(f.db, into)).toBe(true);
  });

  it("never merges away an account with a credential, and changes nothing when it refuses", async () => {
    const f = mergeFixture();
    const into = f.account("automatic");
    for (const kind of ["passkey", "password", "plain"] as const) {
      const from = f.account(kind);
      const machine = (await f.machines.register(from, "Mac"))!;
      expect(await mergeAccounts(f.db, from, into), kind).toBe(false);
      expect(await f.machines.identity(machine.machineToken)).toMatchObject({ accountId: from });
    }
    const automatic = f.account("automatic");
    expect(await mergeAccounts(f.db, automatic, automatic)).toBe(false);
    expect(await mergeAccounts(f.db, automatic, "missing")).toBe(false);
    expect(await mergeAccounts(f.db, "missing", into)).toBe(false);
    expect(await mergeAccounts(f.db, automatic, into, Date.now(), { sql: "?=1", values: [0] })).toBe(false);
    expect(f.one("SELECT COUNT(*) AS count FROM account_aliases")).toEqual({ count: 0 });
    expect(await mergeAccounts(f.db, automatic, into, Date.now(), { sql: "?=1", values: [1] })).toBe(true);
  });

  it("says which accounts are automatic and which IDs are aliases", async () => {
    const f = mergeFixture();
    expect(await isAutomatic(f.db, f.account("automatic"))).toBe(true);
    expect(await isAutomatic(f.db, f.account("passkey"))).toBe(false);
    expect(await isAutomatic(f.db, f.account("plain"))).toBe(false);
    expect(await isAutomatic(f.db, "missing")).toBe(false);
    expect(await aliasTarget(f.db, "missing")).toBeNull();
  });
});
