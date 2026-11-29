import type { D1Database } from "@cloudflare/workers-types";
import type { AccountAuth } from "../auth";
import { isNativeClient } from "../devices/client";
import { bearerToken, boundedJSON, clientAddress, json } from "../http";
import { validComputerName, type AccountMachines } from "../machines";
import { addressKeys, reserveAttempts } from "../password-access/rate-limit";
import { redeemPairingGrant } from "./redeem";
import { AccountPairingGrants, createAutomaticAccount, originHash } from "./store";
export { purgeAutomaticAccounts } from "./gc";

/**
 * New automatic accounts in each fifteen-minute window: per address (an IPv6 /64), per network (an IPv4 /24 or an
 * IPv6 /48), and from everyone. One network alone cannot use up the overall budget, which bounds how fast the
 * table grows; an automatic account grants nothing without a subscription.
 */
const PER_ADDRESS = 10;
const PER_NETWORK = 100;
const OVERALL = 3_000;

export type AutomaticServices = { db: D1Database; auth: AccountAuth; machines: AccountMachines; storageSecret?: Uint8Array };

/**
 * Accounts a computer creates for itself, and the one-use grants that put a scanning phone and that computer
 * in one account: `POST machines/automatic`, `POST machine/pairing-grants`, `POST pairing-grants/redeem`.
 */
export async function routeAutomaticAccounts(request: Request, services: AutomaticServices): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  const routes: Record<string, () => Promise<Response>> = {
    "/api/account/machines/automatic": () => createAccount(request, services),
    "/api/account/machine/pairing-grants": () => mintGrant(request, services),
    "/api/account/pairing-grants/redeem": () => redeemPairingGrant(request, services.db, services.auth),
  };
  const route = routes[path];
  if (!route) return null;
  if (request.method !== "POST") return json(405, { error: "Method not allowed." });
  return route();
}

async function createAccount(request: Request, { db, storageSecret }: AutomaticServices): Promise<Response> {
  if (!isNativeClient(request.headers)) {
    return json(403, { code: "native_only", error: "A computer creates its own account from GrantTap on that computer." });
  }
  const body = await boundedJSON(request);
  const name = typeof body?.name === "string" ? validComputerName(body.name) : null;
  if (!name) return json(400, { code: "invalid", error: "Invalid computer name." });
  const address = clientAddress(request) ?? "unavailable", keys = addressKeys(address);
  if (!await reserveAttempts(db, [["automatic-account", keys.host, PER_ADDRESS],
    ["automatic-account-network", keys.network, PER_NETWORK], ["automatic-account-all", "all", OVERALL]])) {
    return json(429, { code: "rate_limited", error: "Too many new GrantTap accounts from this network. Try again later." },
      { "retry-after": "900" });
  }
  const created = await createAutomaticAccount(db, name, originHash(storageSecret, address));
  return created ? json(201, { ...created, automatic: true })
    : json(503, { code: "unavailable", error: "The account service could not create the account. Try again." });
}

async function mintGrant(request: Request, { db, machines }: AutomaticServices): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin && origin !== "https://granttap.com") return json(403, { error: "Origin not allowed." });
  const token = bearerToken(request);
  if (!token) return json(401, { error: "Machine authorization required." });
  const identity = await machines.identity(token);
  if (!identity) return json(401, { error: "Machine access revoked." });
  const minted = await new AccountPairingGrants(db).mint(identity.machineId);
  return minted ? json(201, minted)
    : json(429, { code: "rate_limited", error: "This computer already has five open pairing QRs. Wait until one expires." });
}
