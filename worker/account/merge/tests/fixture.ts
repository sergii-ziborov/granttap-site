import { createHash, randomUUID } from "node:crypto";
import type { D1Database } from "@cloudflare/workers-types";
import { AccountAuth } from "../../auth";
import { D1AccountStore } from "../../d1-store";
import { AccountMachines } from "../../machines";
import { SqliteD1 } from "../../../../tests/coverage/account-sqlite";

export const hash = (value: string) => createHash("sha256").update(value).digest("hex");

/** Accounts written straight into in-memory SQLite, so every table a merge touches can be filled. */
export function mergeFixture() {
  const sqlite = new SqliteD1(), db = sqlite as unknown as D1Database;
  const auth = new AccountAuth(new D1AccountStore(db));
  const machines = new AccountMachines(db);
  const sql = (text: string, ...values: unknown[]) => sqlite.sqlite.prepare(text).run(...values as []);
  const all = (text: string, ...values: unknown[]) => sqlite.sqlite.prepare(text).all(...values as []);
  const one = (text: string, ...values: unknown[]) => sqlite.sqlite.prepare(text).get(...values as []);
  const account = (kind: "automatic" | "passkey" | "password" | "plain") => {
    const id = randomUUID();
    sql("INSERT INTO accounts(id,created_at) VALUES(?,?)", id, 1);
    if (kind === "automatic") sql("INSERT INTO account_automatic(account_id,created_at) VALUES(?,?)", id, 1);
    if (kind === "passkey") sql("INSERT INTO passkeys(id,account_id,public_key,counter,transports) VALUES(?,?,'AQ',0,'[]')", `key-${id}`, id);
    if (kind === "password") {
      sql("INSERT INTO account_password_credentials(account_id,login,password_hash,updated_at) VALUES(?,?,'x',0)", id, `login-${id.slice(0, 8)}`);
    }
    return id;
  };
  /** A session token; with `details` it records its device as every new session does. */
  const session = async (accountId: string, details = true) => {
    if (details) {
      return (await auth.createSession(accountId, { kind: "app", name: "GrantTap app", signIn: "invite",
        delegated: false })).token;
    }
    const token = randomUUID().replaceAll("-", "").padEnd(43, "x");
    sql("INSERT INTO sessions(token_hash,account_id,expires_at) VALUES(?,?,?)", hash(token), accountId, Date.now() + 60_000);
    return token;
  };
  const seat = (computerId: string, accountId: string) =>
    sql("INSERT INTO managed_computers(computer_id,account_id,expires_at) VALUES(?,?,?)", computerId, accountId, Date.now() + 60_000);
  return { sqlite, db, auth, machines, sql, all, one, account, session, seat };
}
