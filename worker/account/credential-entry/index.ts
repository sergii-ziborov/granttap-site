import type { D1Database } from "@cloudflare/workers-types";
import type { AccountAuth } from "../auth";
import { isNativeClient } from "../devices/client";
import { bearerToken, boundedJSON, json } from "../http";
import type { AccountMachines } from "../machines";
import { isAutomatic } from "../merge";
import { signInMachine } from "./computer";
export { automaticAccountOf, linkComputer, signInMachine, type ComputerLink, type ComputerOutcome } from "./computer";
export { connectAction, isConnectAction, MACHINE_PROOF, provedAfterPut, provenMachine, type ConnectAction,
  type ConnectAnswer, type ConnectRow } from "./connect";

/**
 * The session a device held before it signed in with a passkey or password (`authentication/verify`,
 * `password/sign-in`). When it belongs to an automatic account, that account is merged into the one signed in to.
 */
export const CURRENT_SESSION = "x-granttap-current-session";

const SESSION = /^[A-Za-z0-9_-]{43}$/;
export type MachineSignInServices = { db: D1Database; auth: AccountAuth; machines: AccountMachines };

/**
 * `POST /api/account/machine/sign-in`: a computer (Bearer machine token) signs in to the account of a full
 * session it holds, `{ accountToken }`, for example the GrantTap for Mac session. Native only.
 */
export async function routeMachineSignIn(request: Request, services: MachineSignInServices): Promise<Response | null> {
  if (new URL(request.url).pathname !== "/api/account/machine/sign-in") return null;
  if (request.method !== "POST") return json(405, { error: "Method not allowed." });
  if (!isNativeClient(request.headers)) {
    return json(403, { code: "native_only", error: "Sign a computer in from GrantTap on that computer." });
  }
  const token = bearerToken(request);
  if (!token) return json(401, { error: "Machine authorization required." });
  const identity = await services.machines.identity(token);
  if (!identity) return json(401, { error: "Machine access revoked." });
  const accountToken = (await boundedJSON(request))?.accountToken;
  if (typeof accountToken !== "string" || !SESSION.test(accountToken)) {
    return json(400, { code: "invalid", error: "Invalid account sign-in." });
  }
  const session = await services.auth.sessionInfo(accountToken);
  if (!session) return json(403, { code: "sign_in_required", error: "This GrantTap sign-in is no longer valid." });
  if (session.loginTokenId || session.delegated) {
    return json(403, { code: "full_session_required",
      error: "Sign in to GrantTap with your passkey or password to sign this computer in." });
  }
  const outcome = await signInMachine(services.db, services.machines, identity.machineId, session.accountId);
  if (!outcome) return json(503, { code: "unavailable", error: "Computer sign-in is busy. Try again in a moment." });
  return json(200, { accountId: session.accountId, machineId: identity.machineId, outcome,
    automatic: await isAutomatic(services.db, session.accountId) });
}
