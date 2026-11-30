import type { D1Database } from "@cloudflare/workers-types";
import type { AccountAuth } from "../auth";
import type { HeaderSource } from "../devices/client";
import { UUID } from "../http";
import type { AccountMachines } from "../machines";
import type { ComputerLink } from "./computer";

/**
 * The fields of a one-use connect request that these routes read and write; every other field is kept.
 * `machineVerified` is the server's own record that the computer proved `machineId` (`provedAfterPut`); it is
 * never taken from what a client sends.
 */
export type ConnectRow = { purpose?: string; computerName?: string; passkeyCapable?: boolean; requestSecret?: string;
  decision?: string; machineId?: string; machineToken?: string; accountId?: string; machineVerified?: boolean };
export type ConnectServices = { auth?: AccountAuth; machines?: AccountMachines; db?: D1Database };
export type ReadyServices = Required<ConnectServices>;
export type ConnectCall = { headers: HeaderSource; body: Record<string, unknown> };
/** The status and body to answer, the browser session to set as a cookie, and the row to save. */
export type ConnectAnswer = { status: number; body: Record<string, unknown>; token?: string; row?: ConnectRow };
export type ConnectHandler = (row: ConnectRow, call: ConnectCall, services: ReadyServices) => Promise<ConnectAnswer>;

export const NOT_AUTOMATIC = "This computer's account already has a passkey or password. Sign in with it instead.";
export const UNPROVEN = "Update GrantTap on this computer, then open this page from it again.";
/** `409 account_has_devices`: the computer's automatic account holds a phone, another computer or a purchase. */
export const HAS_DEVICES = "This computer's account also holds your phone, other computers or a subscription. "
  + "Add a passkey or login in GrantTap on your phone, or sign in above to move only this computer.";

/** The header a computer sends with its connect request: its machine token, proving the machine ID it names. */
export const MACHINE_PROOF = "x-granttap-machine";

/**
 * Whether a connect request names a machine ID its computer proved, after a PUT of `machineId`: the same ID was
 * proved before, or this PUT carries that machine's token in `X-GrantTap-Machine`. Anyone can publish a request
 * naming any machine ID, so only a proved one lets the page merge, move or add a credential to its account.
 */
export async function provedAfterPut(current: ConnectRow | undefined, machineId: string | undefined,
  headers: HeaderSource, machines?: AccountMachines): Promise<boolean> {
  if (!machineId) return false;
  if (current?.machineVerified === true && current.machineId === machineId) return true;
  const token = headers.get(MACHINE_PROOF);
  return !!token && !!machines && (await machines.identity(token))?.machineId === machineId;
}

/** The machine ID the request's computer proved, if it proved one. */
export function provenMachine(row: ConnectRow): string | undefined {
  return row.machineVerified === true ? row.machineId : undefined;
}

export function refuse(status: number, error: string): ConnectAnswer {
  return { status, body: { error } };
}

export function limited(): ConnectAnswer {
  return refuse(429, "Too many sign-in attempts. Try again later.");
}

/** The address nginx saw, as `clientAddress` reads it for the account API. */
export function address(headers: HeaderSource): string {
  return headers.get("x-real-ip") || headers.get("cf-connecting-ip") || "unavailable";
}

export function passkeyResponse(body: Record<string, unknown>): { ceremonyId: string; response: { id: string } } | null {
  const { ceremonyId, response } = body;
  return typeof ceremonyId === "string" && UUID.test(ceremonyId) && !!response && typeof response === "object"
    && !Array.isArray(response) && typeof (response as Record<string, unknown>).id === "string"
    ? { ceremonyId, response: response as { id: string } } : null;
}

/**
 * The decided row the computer reads: the account it is in now and its machine. A machine token is in the row
 * only for a newly registered computer; a computer that was merged, moved or kept its account keeps its token.
 */
export function decided(row: ConnectRow, session: { accountId: string; token: string },
  link: ComputerLink | { outcome: "added"; machineId: string }): ConnectAnswer {
  const next: ConnectRow = { ...row, decision: "passkey", accountId: session.accountId, machineId: link.machineId };
  delete next.machineToken;
  if ("machineToken" in link && link.machineToken) next.machineToken = link.machineToken;
  return { status: 200, body: { ok: true, decision: "passkey", outcome: link.outcome }, token: session.token, row: next };
}
