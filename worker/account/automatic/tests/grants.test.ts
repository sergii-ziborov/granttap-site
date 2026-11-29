// @vitest-environment node
import { describe, expect, it } from "vitest";
import { AccountPairingGrants, GRANT_LIFETIME_MS } from "../store";
import { automaticFixture } from "./fixture";

describe("pairing grants a computer seals into its QR", () => {
  it("mints a fifteen-minute grant for a signed-in computer and stores only its hash", async () => {
    const f = await automaticFixture();
    const pc = await f.computer();
    const before = Date.now();
    const response = await f.native("machine/pairing-grants", {}, { token: pc.machineToken });
    expect(response.status).toBe(201);
    const minted = await response.json() as { grant: string; expiresAt: number };
    expect(minted.grant).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(minted.expiresAt).toBeGreaterThanOrEqual(before + GRANT_LIFETIME_MS);
    expect(minted.expiresAt).toBeLessThanOrEqual(Date.now() + GRANT_LIFETIME_MS);
    const stored = f.sqlite.sqlite.prepare("SELECT grant_hash,machine_id FROM account_pairing_grants").all();
    expect(stored).toEqual([{ grant_hash: expect.stringMatching(/^[0-9a-f]{64}$/), machine_id: pc.machineId }]);
    expect(JSON.stringify(stored)).not.toContain(minted.grant);
  });

  it("keeps at most five open grants per computer and refuses revoked or missing machine tokens", async () => {
    const f = await automaticFixture();
    const pc = await f.computer();
    for (let index = 0; index < 5; index++) await f.grant(pc.machineToken);
    const full = await f.native("machine/pairing-grants", {}, { token: pc.machineToken });
    expect(full.status).toBe(429);
    expect(await full.json()).toMatchObject({ code: "rate_limited" });
    expect((await f.native("machine/pairing-grants", {})).status).toBe(401);
    expect((await f.native("machine/pairing-grants", {}, { token: "A".repeat(43) })).status).toBe(401);
    expect((await f.native("machine/pairing-grants", {}, { token: pc.machineToken,
      headers: { origin: "https://elsewhere.example" } })).status).toBe(403);
    expect((await f.native("machine/pairing-grants", undefined, { token: pc.machineToken, method: "GET" })).status).toBe(405);
    await f.machines.revokeSelf(pc.machineToken);
    expect((await f.native("machine/pairing-grants", {}, { token: pc.machineToken })).status).toBe(401);
  });

  it("frees a place when a grant expires and forgets expired grants", async () => {
    const f = await automaticFixture();
    const pc = await f.computer();
    let now = 1_000_000;
    const grants = new AccountPairingGrants(f.db, () => now);
    const first = (await grants.mint(pc.machineId))!;
    for (let index = 0; index < 4; index++) expect(await grants.mint(pc.machineId)).not.toBeNull();
    expect(await grants.mint(pc.machineId)).toBeNull();
    expect(await grants.open(first.grant)).toEqual({ machineId: pc.machineId, accountId: pc.accountId });
    now += GRANT_LIFETIME_MS;
    expect(await grants.open(first.grant)).toBeNull();
    expect(await grants.open("short")).toBeNull();
    expect(await grants.mint(pc.machineId)).not.toBeNull();
    expect(f.count("SELECT COUNT(*) AS count FROM account_pairing_grants")).toBe(1);
  });
});
