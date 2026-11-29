import type { D1Database } from "@cloudflare/workers-types";
import { automaticAccountSql, type AccountMachines } from "../machines";
import { isAutomatic, mergeAccounts, moveMachine } from "../merge";

/** `same`: already there; `merged`: its automatic account joined; `moved`: it left its credentialed account alone. */
export type ComputerOutcome = "same" | "merged" | "moved";
export type ComputerLink = { outcome: ComputerOutcome | "registered"; machineId: string; machineToken?: string };

/** The computer is still in the account the decision was made for. */
function stillIn(machineId: string, accountId: string) {
  return { sql: "EXISTS(SELECT 1 FROM account_machines WHERE id=? AND account_id=? AND revoked_at IS NULL)",
    values: [machineId, accountId] };
}

/**
 * Signs an existing computer in to `accountId`, keeping its machine ID and token. When its own account is
 * automatic, that account is merged into `accountId` with everything in it. When its own account has a passkey
 * or a password, only this computer moves and its seat there is released. Null when the computer is revoked,
 * `accountId` is gone, or another change won twice.
 */
export async function signInMachine(db: D1Database, machines: AccountMachines, machineId: string,
  accountId: string): Promise<ComputerOutcome | null> {
  // A race with a scan or a merge makes a write find nothing; the second look sees the new state.
  for (let attempt = 0; attempt < 2; attempt++) {
    const owner = await machines.owner(machineId);
    if (!owner) return null;
    if (owner === accountId) return "same";
    if (await isAutomatic(db, owner)) {
      if (await mergeAccounts(db, owner, accountId, Date.now(), stillIn(machineId, owner))) return "merged";
    } else if (await moveMachine(db, machineId, accountId)) return "moved";
  }
  return null;
}

/**
 * The computer of a one-use connect page signs in to `accountId`. A computer the page names and that is still
 * linked keeps its machine ID and token (`signInMachine`); any other is registered as a new computer of the
 * account, and only then is a machine token handed back.
 */
export async function linkComputer(db: D1Database, machines: AccountMachines, machineId: string | undefined,
  name: string, accountId: string): Promise<ComputerLink | null> {
  if (machineId && await machines.owner(machineId)) {
    const outcome = await signInMachine(db, machines, machineId, accountId);
    return outcome ? { outcome, machineId } : null;
  }
  const registered = await machines.register(accountId, name);
  return registered ? { outcome: "registered", machineId: registered.id, machineToken: registered.machineToken } : null;
}

/** The automatic account a linked computer is in, or null when it is in no account or one with a credential. */
export async function automaticAccountOf(db: D1Database, machineId: string | undefined): Promise<string | null> {
  if (!machineId) return null;
  const row = await db.prepare(`SELECT m.account_id, ${automaticAccountSql("m.account_id")} AS automatic
    FROM account_machines m WHERE m.id=? AND m.revoked_at IS NULL`).bind(machineId)
    .first<{ account_id: string; automatic: number }>();
  return row?.automatic === 1 ? row.account_id : null;
}
