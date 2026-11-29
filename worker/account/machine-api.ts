import { AccountAuth, isLimitedSession } from "./auth";
import { AccountMachines } from "./machines";
import { bearerToken, boundedJSON, json, sessionToken, UUID } from "./http";

/** HTTP bridge for account-authorized recovery. Machine credentials are never browser-issued. */
export async function routeMachineApi(
  request: Request, auth: AccountAuth, machines: AccountMachines,
): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  if (!path.startsWith("/api/account/")) return null;
  const action = path.slice("/api/account/".length);
  if (!(action === "machines" || action.startsWith("machines/")
    || action === "machine/identity" || action === "machine/self"
    || action === "machine/requests"
    || action.startsWith("machine/requests/")
    || action.startsWith("requests/"))) return null;

  if (action === "machine/identity" || action === "machine/self" || action === "machine/requests"
    || action.startsWith("machine/requests/")) {
    const token = bearerToken(request);
    if (!token) return json(401, { error: "Machine authorization required." });
    if (action === "machine/identity" && request.method === "GET") {
      const identity = await machines.identity(token);
      return identity ? json(200, identity) : json(401, { error: "Machine access revoked." });
    }
    if (action === "machine/self" && request.method === "DELETE") {
      return await machines.revokeSelf(token)
        ? json(200, { revoked: true }) : json(401, { error: "Machine access revoked." });
    }
    if (action === "machine/self" && request.method === "PATCH") {
      const body = await boundedJSON(request);
      if (typeof body?.name !== "string") return json(400, { error: "Invalid computer name." });
      const renamed = await machines.renameSelf(token, body.name);
      return renamed === null ? json(400, { error: "Invalid computer name." })
        : renamed ? json(200, { renamed: true })
          : json(401, { error: "Machine access revoked." });
    }
    if (action === "machine/requests" && request.method === "GET") {
      const pending = await machines.pending(token);
      return pending ? json(200, pending) : json(401, { error: "Machine access revoked." });
    }
    const match = action.match(/^machine\/requests\/([^/]+)\/offer$/);
    if (match && request.method === "POST" && UUID.test(match[1])) {
      const body = await boundedJSON(request);
      if (typeof body?.encryptedOffer !== "string") return json(400, { error: "Invalid sealed offer." });
      return await machines.complete(token, match[1], body.encryptedOffer)
        ? json(200, { ok: true }) : json(404, { error: "Request unavailable." });
    }
    return json(405, { error: "Method not allowed." });
  }

  const session = await auth.sessionInfo(sessionToken(request));
  if (!session) return json(401, { error: "Sign in required." });
  const accountId = session.accountId;
  // A session that never presented the account's credential reaches no computer through it and removes none.
  const reaching = request.method === "DELETE" ? /^machines\/[^/]+$/.test(action)
    : request.method === "POST" && /^machines\/[^/]+\/requests$/.test(action);
  if (reaching && isLimitedSession(session)) {
    return json(403, { code: "full_session_required",
      error: "Sign in with your passkey or password to reach or remove this account's computers." });
  }
  if (action === "machines") {
    if (request.method === "GET") {
      const params = new URL(request.url).searchParams;
      if (params.has("pageSize") || params.has("cursor")) {
        const text = params.get("pageSize") ?? "100";
        const size = /^[1-9]\d?$|^100$/.test(text) ? Number(text) : 0;
        const page = await machines.listPage(accountId, params.get("cursor") ?? undefined, size);
        return page ? json(200, page) : json(400, { error: "Invalid machine page." });
      }
      return json(200, { machines: await machines.list(accountId) });
    }
    if (request.method === "POST") {
      if (!await auth.canManageCredentials(sessionToken(request))) {
        return json(403, { error: "Sign in with a passkey to link a computer." });
      }
      if (request.headers.has("origin") || request.headers.has("sec-fetch-site")) {
        return json(403, { error: "Register computers from GrantTap for Mac." });
      }
      const body = await boundedJSON(request);
      const registered = typeof body?.name === "string" ? await machines.register(accountId, body.name) : null;
      return registered ? json(201, registered) : json(400, { error: "Invalid computer name or account." });
    }
    return json(405, { error: "Method not allowed." });
  }
  const revoke = action.match(/^machines\/([^/]+)$/);
  if (revoke && request.method === "DELETE" && UUID.test(revoke[1])) {
    return await machines.revoke(accountId, revoke[1])
      ? json(200, { revoked: true }) : json(404, { error: "Computer unavailable." });
  }
  const open = action.match(/^machines\/([^/]+)\/requests$/);
  if (open && request.method === "POST" && UUID.test(open[1])) {
    const body = await boundedJSON(request);
    const opened = typeof body?.phonePublicKey === "string"
      ? await machines.open(accountId, open[1], body.phonePublicKey) : null;
    return opened ? json(201, opened) : json(400, { error: "Invalid or unavailable request." });
  }
  const poll = action.match(/^requests\/([^/]+)$/);
  if (poll && request.method === "GET" && UUID.test(poll[1])) {
    const status = await machines.status(accountId, poll[1]);
    if (status === "pending") return json(202, { status });
    const encryptedOffer = status === "ready" ? await machines.claim(accountId, poll[1]) : null;
    return encryptedOffer ? json(200, { encryptedOffer })
      : json(404, { error: "Request unavailable." });
  }
  return json(405, { error: "Method not allowed." });
}
