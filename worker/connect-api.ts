/** Short-lived MCP consent with an optional fresh account passkey. No pairing keys. */
import type { D1Database } from "@cloudflare/workers-types";
import { AccountAuth } from "./account/auth";
import { AccountMachines } from "./account/machines";
import { boundedJSON, sessionCookie } from "./account/http";
import { automaticAccountOf, connectAction, isConnectAction, provedAfterPut, provenMachine } from "./account/credential-entry";

const REQUEST_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TTL_MS = 15 * 60_000;
const memory = new Map<string, { body: string; exp: number }>();

export type ConnectSnapshot = {
  clientName: string;
  purpose?: "account-link";
  computerName?: string;
  paired: boolean;
  passkeyCapable?: boolean;
  phones: Array<{ name: string; status: string; lastSeenAt: number | null }>;
  providers: Array<{ id: string; installed: boolean; ready: boolean }>;
  mesh?: { present: boolean; thisComputer: string; computers: string[]; openTasks: number };
  decision?: "approve" | "deny" | "passkey";
  redirectUrl?: string;
  error?: string;
  requestSecret?: string;
  machineId?: string;
  machineToken?: string;
  accountId?: string;
  /** Set by the PUT route only: the computer proved `machineId` with its machine token. */
  machineVerified?: boolean;
};

function secret(request: Request): string | undefined {
  return request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
}

function visible(row: ConnectSnapshot): ConnectSnapshot {
  const publicRow = { ...row };
  delete publicRow.requestSecret;
  delete publicRow.machineId;
  delete publicRow.machineToken;
  delete publicRow.accountId;
  delete publicRow.machineVerified;
  return publicRow;
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function isRequestId(value: string): boolean {
  return REQUEST_ID.test(value);
}

function isLoopbackRedirect(value: string): boolean {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    return url.protocol === "http:"
      && (host === "127.0.0.1" || host === "localhost" || host === "::1")
      && /\/(callback|oauth|redirect)(\/|$)/.test(url.pathname);
  } catch {
    return false;
  }
}

function sanitizeSnapshot(input: unknown, current?: ConnectSnapshot): ConnectSnapshot | undefined {
  if (!input || typeof input !== "object") return current;
  const raw = input as Record<string, unknown>;
  const next: ConnectSnapshot = {
    clientName: current?.clientName ?? "Coding app",
    purpose: current?.purpose,
    computerName: current?.computerName,
    paired: current?.paired ?? false,
    passkeyCapable: current?.passkeyCapable ?? false,
    phones: current?.phones ?? [],
    providers: current?.providers ?? [],
    mesh: current?.mesh,
    decision: current?.decision,
    redirectUrl: current?.redirectUrl,
    error: current?.error,
    requestSecret: current?.requestSecret,
    machineId: current?.machineId,
    machineToken: current?.machineToken,
    accountId: current?.accountId,
  };
  if (typeof raw.clientName === "string") {
    next.clientName = raw.clientName.trim().slice(0, 80) || "Coding app";
  }
  if (raw.purpose === "account-link") next.purpose = "account-link";
  if (typeof raw.computerName === "string") next.computerName = raw.computerName.trim().slice(0, 80);
  if (typeof raw.machineId === "string" && REQUEST_ID.test(raw.machineId)) next.machineId = raw.machineId;
  if (typeof raw.paired === "boolean") next.paired = raw.paired;
  if (typeof raw.passkeyCapable === "boolean") next.passkeyCapable = raw.passkeyCapable;
  if (Array.isArray(raw.phones)) {
    next.phones = raw.phones.slice(0, 4).flatMap((phone) => {
      if (!phone || typeof phone !== "object") return [];
      const row = phone as Record<string, unknown>;
      if (typeof row.name !== "string") return [];
      return [{
        name: row.name.trim().slice(0, 80) || "iPhone",
        status: row.status === "seen" ? "seen" : "paired",
        lastSeenAt: typeof row.lastSeenAt === "number" ? row.lastSeenAt : null,
      }];
    });
  }
  if (Array.isArray(raw.providers)) {
    next.providers = raw.providers.slice(0, 8).flatMap((provider) => {
      if (!provider || typeof provider !== "object") return [];
      const row = provider as Record<string, unknown>;
      if (row.id !== "codex" && row.id !== "claude" && row.id !== "cursor") return [];
      return [{
        id: row.id,
        installed: row.installed === true,
        ready: row.ready === true,
      }];
    });
  }
  if (raw.mesh && typeof raw.mesh === "object") {
    const mesh = raw.mesh as Record<string, unknown>;
    const computers = Array.isArray(mesh.computers)
      ? mesh.computers.flatMap((name) => typeof name === "string" && name.trim() ? [name.trim().slice(0, 80)] : []).slice(0, 8)
      : [];
    next.mesh = {
      present: mesh.present === true,
      thisComputer: typeof mesh.thisComputer === "string" ? mesh.thisComputer.trim().slice(0, 80) : "",
      computers,
      openTasks: Number.isFinite(mesh.openTasks) ? Math.max(0, Math.min(999, Math.floor(Number(mesh.openTasks)))) : 0,
    };
  }
  if (raw.decision === "approve" || raw.decision === "deny") next.decision = raw.decision;
  if (typeof raw.error === "string") next.error = raw.error.slice(0, 300);
  return next;
}

async function readRow(id: string): Promise<ConnectSnapshot | undefined> {
  const local = memory.get(id);
  if (local) {
    if (local.exp <= Date.now()) {
      memory.delete(id);
      return undefined;
    }
    return JSON.parse(local.body) as ConnectSnapshot;
  }
  try {
    const cache = await caches.open("granttap-connect");
    const hit = await cache.match(new Request(`https://granttap.com/__connect/${id}`));
    if (!hit) return undefined;
    return await hit.json() as ConnectSnapshot;
  } catch {
    return undefined;
  }
}

async function writeRow(id: string, row: ConnectSnapshot): Promise<void> {
  const body = JSON.stringify(row);
  memory.set(id, { body, exp: Date.now() + TTL_MS });
  try {
    const cache = await caches.open("granttap-connect");
    await cache.put(
      new Request(`https://granttap.com/__connect/${id}`),
      new Response(body, {
        headers: {
          "content-type": "application/json",
          "cache-control": `public, max-age=${Math.floor(TTL_MS / 1000)}`,
        },
      }),
    );
  } catch {
    // Vitest and local Node have no Cache API.
  }
}

/** `db` is the account database: it lets the page merge or move this computer and add a first credential. */
export async function handleConnectApi(request: Request, auth?: AccountAuth,
  machines?: AccountMachines, db?: D1Database): Promise<Response | null> {
  const url = new URL(request.url);
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts[0] !== "api" || parts[1] !== "connect" || parts[2] !== "requests") return null;
  const id = parts[3] ?? "";
  if (!isRequestId(id)) return json(400, { error: "Invalid connection request." });
  const action = parts[4];

  if (request.method === "GET" && !action) {
    const row = await readRow(id);
    if (!row) return json(404, { error: "This connection request expired. Start again in your coding app." });
    // The page offers a first passkey or login only for a computer that proved it is in an automatic account that
    // holds nothing but that computer; a shared one (`accountShared`) gets it on its phone.
    const account = db && !row.decision ? await automaticAccountOf(db, provenMachine(row)).catch(() => null) : null;
    return json(200, { ...secret(request) && secret(request) === row.requestSecret
      ? { ...visible(row), machineId: row.machineId, machineToken: row.machineToken,
        accountId: row.accountId } : visible(row),
    accountAutomatic: !!account, accountShared: !!account && !account.alone });
  }

  if (request.method === "PUT" && !action) {
    const current = await readRow(id);
    const requestSecret = secret(request);
    if (current?.requestSecret && requestSecret !== current.requestSecret) {
      return json(403, { error: "Computer request authentication failed." });
    }
    const incoming = sanitizeSnapshot(await request.json().catch(() => null), current);
    if (!incoming) return json(400, { error: "Invalid connection snapshot." });
    if (!current && requestSecret) incoming.requestSecret = requestSecret;
    // Only the computer's own machine token (`X-GrantTap-Machine`) proves the machine ID it names.
    incoming.machineVerified = await provedAfterPut(current, incoming.machineId, request.headers, machines)
      .catch(() => false);
    await writeRow(id, incoming);
    return json(200, { ok: true });
  }

  if (request.method === "POST" && isConnectAction(action)) {
    // Passkey or login sign-in, or a first passkey or login for the computer's automatic account.
    const answer = await connectAction(action, await readRow(id), { headers: request.headers,
      body: await boundedJSON(request) }, { auth, machines, db });
    if (answer.row) await writeRow(id, answer.row as ConnectSnapshot);
    return new Response(JSON.stringify(answer.body), {
      status: answer.status, headers: { "content-type": "application/json", "cache-control": "no-store",
        ...answer.token ? { "set-cookie": sessionCookie(answer.token) } : {} },
    });
  }

  if (request.method === "POST" && action === "decision") {
    const current = await readRow(id);
    if (!current) return json(404, { error: "This connection request expired. Start again in your coding app." });
    const body = await request.json().catch(() => null) as { decision?: string } | null;
    if (body?.decision !== "approve" && body?.decision !== "deny") {
      return json(400, { error: "Choose Approve or Deny." });
    }
    if (!current.decision) current.decision = body.decision;
    await writeRow(id, current);
    return json(200, { ok: true, decision: current.decision });
  }

  if (request.method === "POST" && action === "redirect") {
    const current = await readRow(id);
    if (!current) return json(404, { error: "This connection request expired. Start again in your coding app." });
    const body = await request.json().catch(() => null) as { redirectUrl?: string } | null;
    const accountDestination = current.purpose === "account-link"
      && current.decision === "passkey" && body?.redirectUrl === "https://granttap.com/account";
    if (!body?.redirectUrl || (!isLoopbackRedirect(body.redirectUrl) && !accountDestination)) {
      return json(400, { error: "Redirect is not a coding-app callback." });
    }
    current.redirectUrl = body.redirectUrl;
    await writeRow(id, current);
    return json(200, { ok: true });
  }

  return json(405, { error: "Method not allowed." });
}
