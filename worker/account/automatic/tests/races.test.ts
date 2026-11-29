// @vitest-environment node
import type { D1Database } from "@cloudflare/workers-types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountPairingGrants } from "../store";
import { automaticFixture } from "./fixture";

/** When set, the decision believes every account is automatic, as if a credential arrived just after it looked. */
const stale = vi.hoisted(() => ({ automatic: false }));
vi.mock("../../merge", async importOriginal => {
  const actual = await importOriginal<typeof import("../../merge")>();
  return { ...actual, isAutomatic: async (db: D1Database, accountId: string) =>
    stale.automatic || actual.isAutomatic(db, accountId) };
});

afterEach(() => { vi.restoreAllMocks(); stale.automatic = false; });

/** The grant as a decision saw it, while the computer's account has since changed under it. */
function staleView(accountId: string, machineId: string) {
  vi.spyOn(AccountPairingGrants.prototype, "open").mockResolvedValue({ machineId, accountId });
}

describe("a redemption that races another change", () => {
  it("never uses the grant when the computer moved after the decision, and says the service is busy", async () => {
    const f = await automaticFixture();
    const pc = await f.computer(), owner = await f.credentialed();
    const code = await f.grant(pc.machineToken);
    staleView(owner.accountId, pc.machineId);
    expect(await f.redeem(code)).toMatchObject({ status: 503, body: { code: "unavailable" } });
    expect(await f.redeem(code, owner.phone)).toMatchObject({ status: 503 });
    const other = await f.credentialed();
    staleView(pc.accountId, other.machineId);
    expect(await f.redeem(code, owner.phone)).toMatchObject({ status: 503 });
    vi.restoreAllMocks();
    expect(f.count("SELECT COUNT(*) AS count FROM sessions")).toBe(2);
    expect(await f.redeem(code)).toMatchObject({ status: 200, body: { outcome: "joined", accountId: pc.accountId } });
  });

  it("never creates a full session for an account that has a credential, whatever the decision believed", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed();
    const code = await f.grant(owner.machineToken);
    stale.automatic = true;
    expect(await f.redeem(code)).toMatchObject({ status: 503 });
    expect(f.count("SELECT COUNT(*) AS count FROM sessions")).toBe(1);
    stale.automatic = false;
    const joined = await f.redeem(code);
    expect(joined.body).toMatchObject({ outcome: "joined", automatic: false });
    expect(await f.auth.canManageCredentials(joined.body.token as string)).toBe(false);
  });
});
