import { randomUUID } from "node:crypto";
import type { D1Database } from "@cloudflare/workers-types";
import { handleAccountApi } from "../../api";
import { AccountAuth } from "../../auth";
import { D1AccountStore } from "../../d1-store";
import { AccountMachines } from "../../machines";
import { SqliteD1 } from "../../../../tests/coverage/account-sqlite";

export const STORAGE = new Uint8Array(32).fill(5);
const base = "https://granttap.com/api/account/";
type Created = { accountId: string; machineId: string; machineToken: string; automatic: boolean };

/** The account service over in-memory SQLite, called the way the computer and the phone call it. */
export async function automaticFixture(storage: Uint8Array | null = STORAGE) {
  const sqlite = new SqliteD1(), db = sqlite as unknown as D1Database;
  const auth = new AccountAuth(new D1AccountStore(db));
  const machines = new AccountMachines(db);
  const call = async (path: string, init: RequestInit = {}) => (await handleAccountApi(new Request(base + path, init), db,
    undefined, storage ?? undefined))!;
  const native = (path: string, body?: unknown, options: { token?: string; ip?: string; method?: string;
    headers?: Record<string, string> } = {}) => call(path, { method: options.method ?? "POST",
    headers: { "content-type": "application/json", "x-real-ip": options.ip ?? "203.0.113.7",
      ...(options.token === undefined ? {} : { authorization: `Bearer ${options.token}` }), ...options.headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }) });

  /** A computer that signs itself in to a new automatic account. */
  const computer = async (name = "Office PC", ip = "203.0.113.7") => {
    const response = await native("machines/automatic", { name }, { ip });
    if (response.status !== 201) throw new Error(`automatic account: ${response.status}`);
    return await response.json() as Created;
  };
  /** An account with a passkey, a full phone session and a computer of its own. */
  const credentialed = async () => {
    const accountId = randomUUID();
    await new D1AccountStore(db).createAccount(accountId, { id: `passkey-${accountId}`, accountId,
      publicKey: new Uint8Array([1]), counter: 0 });
    const phone = (await auth.createSession(accountId,
      { kind: "app", name: "GrantTap app", signIn: "passkey", delegated: false })).token;
    const machine = (await machines.register(accountId, "MacBook"))!;
    return { accountId, phone, machineId: machine.id, machineToken: machine.machineToken };
  };
  const grant = async (machineToken: string) => {
    const response = await native("machine/pairing-grants", {}, { token: machineToken });
    if (response.status !== 201) throw new Error(`pairing grant: ${response.status}`);
    return (await response.json() as { grant: string; expiresAt: number }).grant;
  };
  const redeem = async (code: string, token?: string) => {
    const response = await native("pairing-grants/redeem", { grant: code }, { token });
    return { status: response.status, body: await response.json() as Record<string, unknown> };
  };
  const count = (sql: string, ...values: unknown[]) =>
    Number((sqlite.sqlite.prepare(sql).get(...values as []) as { count: number }).count);
  return { sqlite, db, auth, machines, call, native, computer, credentialed, grant, redeem, count };
}
