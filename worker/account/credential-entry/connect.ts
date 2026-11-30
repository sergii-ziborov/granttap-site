import { describeClient } from "../devices/client";
import { isAutomatic } from "../merge";
import { normalizeLogin, verifyPassword } from "../password-access/passwords";
import { reservePasswordAttempt } from "../password-access/rate-limit";
import { AccountPasswords } from "../password-access/store";
import { address, decided, limited, passkeyResponse, provenMachine, refuse, type ConnectAnswer, type ConnectCall,
  type ConnectHandler, type ConnectRow, type ConnectServices, type ReadyServices } from "./answers";
import { linkComputer } from "./computer";
import { addPasskey, addPasskeyOptions, addPassword } from "./connect-add";
export type { ConnectAnswer, ConnectRow, ConnectServices } from "./answers";
export { MACHINE_PROOF, provedAfterPut, provenMachine } from "./answers";

const handlers = {
  passkey: signInWithPasskey,
  password: signInWithPassword,
  "add-passkey-options": addPasskeyOptions,
  "add-passkey": addPasskey,
  "add-password": addPassword,
} satisfies Record<string, ConnectHandler>;
export type ConnectAction = keyof typeof handlers;

export function isConnectAction(value: unknown): value is ConnectAction {
  return typeof value === "string" && Object.hasOwn(handlers, value);
}

/**
 * `POST /api/connect/requests/:id/<action>` from the one-use page on granttap.com, for the Hetzner service and
 * the Worker alike. `passkey` and `password` sign the page's computer in to the account they prove; the `add-`
 * actions give the computer's automatic account its first passkey or login. Every success decides the row with
 * `decision: "passkey"`, which the computer reads with its request secret.
 */
export async function connectAction(action: ConnectAction, row: ConnectRow | undefined,
  call: { headers: ConnectCall["headers"]; body: unknown }, services: ConnectServices): Promise<ConnectAnswer> {
  if (call.headers.get("origin") !== "https://granttap.com") {
    return refuse(403, action === "passkey" ? "Passkey approval requires this website." : "Sign in on granttap.com.");
  }
  const { auth, machines, db } = services;
  if (!auth) return refuse(503, "Passkey service unavailable.");
  if (!row) return refuse(404, "Connection request expired.");
  if (row.passkeyCapable !== true) return refuse(409, "Update the Mac helper to use passkeys.");
  if (!row.requestSecret || !machines || !db) return refuse(409, "Update the Mac helper for device-wide passkey access.");
  if (row.decision) return refuse(409, "Request already decided.");
  const body = call.body && typeof call.body === "object" && !Array.isArray(call.body)
    ? call.body as Record<string, unknown> : {};
  try {
    return await handlers[action](row, { headers: call.headers, body }, { auth, machines, db });
  } catch {
    return refuse(503, "Account sign-in is temporarily unavailable.");
  }
}

async function signInWithPasskey(row: ConnectRow, call: ConnectCall, services: ReadyServices): Promise<ConnectAnswer> {
  const ceremony = passkeyResponse(call.body);
  if (!ceremony) return refuse(400, "Invalid passkey response.");
  const session = await services.auth.completeAuthentication(ceremony.ceremonyId, ceremony.response,
    describeClient(call.headers, "passkey"));
  if (!session) return refuse(401, "Passkey verification failed or expired.");
  return signIn(row, session, services);
}

/** The same checks, limits and answers as `POST /api/account/password/sign-in`. */
async function signInWithPassword(row: ConnectRow, call: ConnectCall, services: ReadyServices): Promise<ConnectAnswer> {
  const login = normalizeLogin(call.body.login), password = call.body.password;
  if (!login || typeof password !== "string" || Array.from(password.normalize("NFC")).length > 128) {
    return refuse(400, "Enter your GrantTap login and password.");
  }
  if (!await reservePasswordAttempt(services.db, login, address(call.headers))) return limited();
  const passwords = new AccountPasswords(services.db), credential = await passwords.byLogin(login);
  if (!await verifyPassword(password, credential?.password_hash ?? null)) {
    return refuse(401, "The login or password is incorrect.");
  }
  const session = await services.auth.createSession(credential!.account_id, describeClient(call.headers, "password"));
  if ((await passwords.byAccount(credential!.account_id))?.password_hash !== credential!.password_hash) {
    await services.auth.logout(session.token);
    return refuse(401, "The login or password is incorrect.");
  }
  return signIn(row, session, services);
}

/**
 * A computer that cannot be signed in leaves no browser session behind. A computer already in another account is
 * signed in only when it proved the machine ID it named (`mayTake`); otherwise the page answers as it did before
 * accounts could merge: 409.
 */
async function signIn(row: ConnectRow, session: { accountId: string; token: string },
  services: ReadyServices): Promise<ConnectAnswer> {
  const owner = row.machineId ? await services.machines.owner(row.machineId) : null;
  if (owner && owner !== session.accountId && !await mayTake(row, owner, services)) {
    await services.auth.logout(session.token);
    return refuse(409, "This Mac is linked to another GrantTap account.");
  }
  const link = await linkComputer(services.db, services.machines, row.machineId, row.computerName || "Mac",
    session.accountId);
  if (!link) {
    await services.auth.logout(session.token);
    return refuse(503, "Computer link unavailable.");
  }
  return decided(row, session, link);
}

/**
 * Whether the page may sign in a computer that is in another account. Anyone can publish a request naming any
 * machine ID, so only one the computer proved with its machine token counts. Then the account sign-in page takes
 * the computer from any account; approving a coding app takes it only from an automatic account, never from one
 * that has a credential. Either way `signInMachine` merges an automatic account only while it holds nothing but
 * this computer, and otherwise moves this computer alone.
 */
async function mayTake(row: ConnectRow, owner: string, services: ReadyServices): Promise<boolean> {
  if (!provenMachine(row)) return false;
  return row.purpose === "account-link" || await isAutomatic(services.db, owner);
}
