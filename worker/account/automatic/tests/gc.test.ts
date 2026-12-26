// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { purgeAutomaticAccounts } from "..";
import { automaticFixture } from "./fixture";

const DAY = 86_400_000;

describe("removing unused automatic accounts", () => {
  it("deletes only automatic accounts with no credential, receipt, live session or recently seen computer", async () => {
    const f = await automaticFixture();
    const sql = (text: string, ...values: unknown[]) => f.sqlite.sqlite.prepare(text).run(...values as []);
    const old = Date.now() - 31 * DAY;
    const accounts: Record<string, string> = {};
    for (const name of ["idle", "young", "passkey", "password", "receipt", "sandbox", "purchase", "session", "seen",
      "revoked", "tester", "token", "ended-tester", "ended-token"]) {
      const created = await f.computer(name, `198.51.100.${Object.keys(accounts).length + 1}`);
      accounts[name] = created.accountId;
      if (name !== "young") {
        sql("UPDATE account_automatic SET created_at=? WHERE account_id=?", old, created.accountId);
        sql("UPDATE account_machines SET created_at=? WHERE account_id=?", old, created.accountId);
      }
    }
    sql("INSERT INTO passkeys(id,account_id,public_key,counter,transports) VALUES('k',?,'AQ',0,'[]')", accounts.passkey);
    sql("INSERT INTO account_password_credentials(account_id,login,password_hash,updated_at) VALUES(?,'login','x',0)", accounts.password);
    for (const [table, name] of [["account_subscriptions", "receipt"], ["account_sandbox_subscriptions", "sandbox"]]) {
      sql(`INSERT INTO ${table}(original_id,account_id,transaction_id,product_id,seat_limit,purchase_date,signed_date,expires_at)
        VALUES(?,?,'t','p',2,0,0,0)`, name, accounts[name]);
    }
    sql(`INSERT INTO account_app_purchases(app_transaction_id,account_id,original_purchase_date,receipt_created_at,
      recorded_at) VALUES('paid',?,1,1,1)`, accounts.purchase);
    sql("INSERT INTO sessions(token_hash,account_id,expires_at) VALUES(?,?,?)",
      createHash("sha256").update("live").digest("hex"), accounts.session, Date.now() + DAY);
    sql("INSERT INTO sessions(token_hash,account_id,expires_at) VALUES(?,?,?)",
      createHash("sha256").update("ended").digest("hex"), accounts.idle, Date.now() - 1);
    sql("UPDATE account_machines SET last_seen_at=? WHERE account_id=?", Date.now() - DAY, accounts.seen);
    sql("UPDATE account_machines SET last_seen_at=?,revoked_at=? WHERE account_id=?", Date.now(), Date.now(), accounts.revoked);
    // An operator's live tester grant and a live sign-in token keep an account; ended ones do not.
    sql("INSERT INTO account_beta_relay_grants(account_id,expires_at) VALUES(?,?)", accounts.tester, Date.now() + DAY);
    sql("INSERT INTO account_beta_relay_grants(account_id,expires_at,revoked_at) VALUES(?,?,1)", accounts["ended-tester"],
      Date.now() + DAY);
    for (const [name, revoked] of [["token", null], ["ended-token", 1]] as const) {
      sql(`INSERT INTO account_login_tokens(id,account_id,token_hash,name,created_at,expires_at,max_uses,revoked_at)
        VALUES(?,?,?,'Reviewer',0,?,5,?)`, name, accounts[name], `hash-${name}`, Date.now() + DAY, revoked);
    }
    sql("INSERT INTO accounts(id,created_at) VALUES('legacy',0)");
    const pc = await f.computer("grants", "192.0.2.1");
    await f.grant(pc.machineToken);
    sql("UPDATE account_pairing_grants SET expires_at=?", Date.now() - 1);

    expect(await purgeAutomaticAccounts(f.db, Date.now(), 1)).toBe(1);
    expect(await purgeAutomaticAccounts(f.db)).toBe(3);
    expect(await purgeAutomaticAccounts(f.db)).toBe(0);
    const left = new Set(f.sqlite.sqlite.prepare("SELECT id FROM accounts").all().map(row => row.id));
    for (const name of ["idle", "revoked", "ended-tester", "ended-token"]) expect(left.has(accounts[name]), name).toBe(false);
    for (const name of ["young", "passkey", "password", "receipt", "sandbox", "purchase", "session", "seen", "tester",
      "token"]) {
      expect(left.has(accounts[name]), name).toBe(true);
    }
    expect(left.has("legacy")).toBe(true);
    expect(f.count("SELECT COUNT(*) AS count FROM account_pairing_grants")).toBe(0);
    expect(f.count("SELECT COUNT(*) AS count FROM account_automatic WHERE account_id=?", accounts.idle)).toBe(0);
  });
});
