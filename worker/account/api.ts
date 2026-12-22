import { AccountAuth, isLimitedSession } from "./auth";
import type { D1Database } from "@cloudflare/workers-types";
import { D1AccountStore } from "./d1-store";
import { bearerToken, boundedJSON, json, sessionCookie, sessionToken, UUID } from "./http";
import { AccountMachines } from "./machines";
import { routeMachineApi } from "./machine-api";
import { AccountBetaRelay } from "./beta-relay";
import { AccountDeviceInvites, routeDeviceInvites } from "./device-invites";
import { routeManagedSubscriptions, type ManagedBilling } from "./subscriptions/api";
import { routeAppPurchases } from "./app-purchases/api";
import { routeControlAccess } from "./control-access";
import { routePasswordAccess } from "./password-access";
import { routeLoginTokens } from "./login-tokens";
import { routeBrowserTokenAccess } from "./browser-token-access";
import { describeClient, describeTransport } from "./devices/client";
import { routeDevices } from "./devices";
import { routeQrSignIn } from "./qr-sign-in";
import { routeWebKey } from "./web-key";
import { routeAutomaticAccounts } from "./automatic";
import { CURRENT_SESSION, routeMachineSignIn } from "./credential-entry";

export async function routeAccountApi(request: Request, auth: AccountAuth,
                                      machines?: AccountMachines,
                                      betaRelay?: AccountBetaRelay,
                                      deviceInvites?: AccountDeviceInvites): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/account/")) return null;
  const action = url.pathname.slice("/api/account/".length);
  const isMutation = request.method !== "GET";
  const origin = request.headers.get("origin");
  if (isMutation && origin && origin !== "https://granttap.com") {
    return json(403, { error: "Origin not allowed." });
  }

  if (deviceInvites) {
    const inviteResponse = await routeDeviceInvites(request, action, auth, deviceInvites);
    if (inviteResponse) return inviteResponse;
  }

  if (machines) {
    const machineResponse = await routeMachineApi(request, auth, machines);
    if (machineResponse) return machineResponse;
  }

  if (request.method === "POST" && action === "registration/options") {
    // A full session of an automatic account adds the passkey to that account; anything else creates an account.
    return json(200, await auth.sessionPasskeyOptions(bearerToken(request)) ?? await auth.registrationOptions());
  }
  if (request.method === "POST" && action === "authentication/options") {
    return json(200, await auth.authenticationOptions());
  }
  if (request.method === "POST" && (action === "registration/verify" || action === "authentication/verify")) {
    const body = await boundedJSON(request);
    const ceremonyId = body?.ceremonyId;
    const response = body?.response;
    if (typeof ceremonyId !== "string" || !UUID.test(ceremonyId)
      || !response || typeof response !== "object" || Array.isArray(response)
      || typeof (response as Record<string, unknown>).id !== "string") {
      return json(400, { error: "Invalid passkey response." });
    }
    const credential = response as { id: string };
    const details = describeClient(request.headers, "passkey");
    const result = action === "registration/verify"
      ? await auth.completeRegistration(ceremonyId, credential, details)
      : await auth.completeAuthentication(ceremonyId, credential, details);
    if (!result) return json(401, { error: "Passkey verification failed or expired." });
    const merged = action === "authentication/verify"
      && await auth.mergeCurrentSession(request.headers.get(CURRENT_SESSION), result.accountId);
    const nativeClient = !origin && !request.headers.has("sec-fetch-site");
    return json(200, {
      ...nativeClient ? { accountId: result.accountId, token: result.token } : { accountId: result.accountId },
      ...merged ? { merged: true } : {},
    }, { "set-cookie": sessionCookie(result.token) });
  }
  if (request.method === "GET" && action === "me") {
    const accountId = await auth.accountForToken(sessionToken(request));
    return accountId ? json(200, { accountId, automatic: await auth.isAutomatic(accountId) })
      : json(401, { error: "Sign in required." });
  }
  if (request.method === "GET" && action === "beta-relay" && betaRelay) {
    const accountId = await auth.accountForToken(sessionToken(request));
    return accountId ? json(200, await betaRelay.state(accountId))
      : json(401, { error: "Sign in required." });
  }
  if (request.method === "POST" && action === "logout") {
    await auth.logout(sessionToken(request));
    return json(200, { ok: true }, { "set-cookie": sessionCookie("", 0) });
  }
  if (request.method === "DELETE" && action === "me") {
    // A browser approved by QR and a session that never presented the credential cannot delete it; App Review's
    // sign-in token can.
    const session = await auth.sessionInfo(sessionToken(request));
    if (session && (session.signIn === "qr" || isLimitedSession(session))) {
      return json(403, { error: "Sign in with a passkey or password, or use the app, to delete the account.",
        reason: "full-session-required" });
    }
    const deleted = await auth.deleteAccount(sessionToken(request));
    return deleted
      ? json(200, { deleted: true }, { "set-cookie": sessionCookie("", 0) })
      : json(401, { error: "Sign in required." });
  }
  return json(405, { error: "Method not allowed." });
}

export async function handleAccountApi(request: Request, db: D1Database,
  billing?: ManagedBilling, storageSecret: Uint8Array | undefined = billing?.signingKey): Promise<Response | null> {
  const auth = new AccountAuth(new D1AccountStore(db, describeTransport(request)));
  const machines = new AccountMachines(db);
  return await routePasswordAccess(request, db, auth)
    ?? await routeQrSignIn(request, db, auth, storageSecret)
    ?? await routeWebKey(request, db, auth, storageSecret)
    ?? await routeDevices(request, db, auth)
    ?? await routeBrowserTokenAccess(request, db, auth)
    ?? await routeLoginTokens(request, db, auth)
    ?? await routeControlAccess(request, { db, auth, billing })
    ?? await routeAppPurchases(request, { db, auth, receipts: billing?.receipts })
    ?? await routeManagedSubscriptions(request, { db, auth, machines, billing })
    // Before the machine API, which would read `machines/automatic` as a signed-in account's computer.
    ?? await routeAutomaticAccounts(request, { db, auth, machines, storageSecret })
    ?? await routeMachineSignIn(request, { db, auth, machines })
    ?? routeAccountApi(request, auth, machines, new AccountBetaRelay(db), new AccountDeviceInvites(db));
}
