// @vitest-environment node
import type { D1Database } from "@cloudflare/workers-types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { entryFixture, PASSWORD } from "../../credential-entry/tests/fixture";
import { AccountPairingGrants } from "../store";
import { automaticFixture } from "./fixture";

/**
 * `automatic`: the decision believes every account is automatic, as if a credential arrived just after it looked.
 * `alone`: it believes every account holds nothing but the one device, as if a phone, a computer or a purchase
 * arrived just after it looked. Each write must check the real state again in its own transaction.
 */
const stale = vi.hoisted(() => ({ automatic: false, alone: false }));
vi.mock("../../merge", async importOriginal => {
  const actual = await importOriginal<typeof import("../../merge")>();
  return { ...actual,
    isAutomatic: async (db: D1Database, accountId: string) => stale.automatic || actual.isAutomatic(db, accountId),
    holdsNothingElse: async (...args: Parameters<typeof actual.holdsNothingElse>) =>
      stale.alone || actual.holdsNothingElse(...args) };
});

afterEach(() => { vi.restoreAllMocks(); stale.automatic = false; stale.alone = false; });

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

  it("never carries a phone that joined the computer's account meanwhile into the scanning phone's account", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed(), home = await f.computer("Home PC");
    const homePhone = (await f.redeem(await f.grant(home.machineToken))).body.token as string;
    const code = await f.grant(home.machineToken);
    stale.alone = true;
    expect(await f.redeem(code, owner.phone)).toMatchObject({ status: 503 });
    expect(await f.machines.identity(home.machineToken)).toMatchObject({ accountId: home.accountId, automatic: true });
    expect(await f.auth.accountForToken(homePhone)).toBe(home.accountId);
    expect(f.count("SELECT COUNT(*) AS count FROM account_aliases")).toBe(0);
    stale.alone = false;
    expect(await f.redeem(code, owner.phone)).toMatchObject({ status: 200, body: { outcome: "computer_joined" } });
    expect(await f.auth.accountForToken(homePhone)).toBe(home.accountId);
    expect(await f.auth.canManageCredentials(homePhone)).toBe(true);
  });

  it("never writes a full session once the computer's account holds more than that computer", async () => {
    const f = await automaticFixture();
    const home = await f.computer("Home PC");
    await f.redeem(await f.grant(home.machineToken));
    const code = await f.grant(home.machineToken);
    const sessions = f.count("SELECT COUNT(*) AS count FROM sessions");
    stale.alone = true;
    expect(await f.redeem(code)).toMatchObject({ status: 503 });
    expect(f.count("SELECT COUNT(*) AS count FROM sessions")).toBe(sessions);
    stale.alone = false;
    const joined = await f.redeem(code);
    expect(joined.body).toMatchObject({ outcome: "joined", delegated: true });
  });

  it("never brings a phone's computer into a credentialed account when it arrived after the look", async () => {
    const f = await automaticFixture();
    const owner = await f.credentialed(), strangerPc = await f.computer("Stranger's computer");
    const stranger = (await f.redeem(await f.grant(strangerPc.machineToken))).body.token as string;
    const code = await f.grant(owner.machineToken);
    stale.alone = true;
    expect(await f.redeem(code, stranger)).toMatchObject({ status: 503 });
    expect(await f.machines.identity(strangerPc.machineToken)).toMatchObject({ accountId: strangerPc.accountId });
    expect(await f.auth.accountForToken(stranger)).toBe(strangerPc.accountId);
    stale.alone = false;
    expect(await f.redeem(code, stranger)).toMatchObject({ status: 409, body: { code: "sign_in_to_merge" } });
  });

  it("never merges a computer's account that holds more, nor gives it a first credential from the computer", async () => {
    const f = await entryFixture();
    const other = await f.credentialed(), pc = await f.automaticPhone();
    stale.alone = true;
    const signIn = await f.native("machine/sign-in", { accountToken: other.phone }, { token: pc.machineToken });
    expect(signIn.status).toBe(503);
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId, automatic: true });
    expect(await f.page("add-password", f.row(pc.machineId), { login: "late.fixture", password: PASSWORD }))
      .toMatchObject({ status: 409 });
    const options = await f.page("add-passkey-options", f.row(pc.machineId), {});
    expect(await f.page("add-passkey", f.row(pc.machineId),
      { ceremonyId: options.body.ceremonyId, response: { id: "late-passkey" } })).toMatchObject({ status: 401 });
    expect(f.count("SELECT COUNT(*) AS count FROM passkeys WHERE account_id=?", pc.accountId)).toBe(0);
    expect(f.count("SELECT COUNT(*) AS count FROM account_password_credentials")).toBe(0);
    expect(await f.auth.canManageCredentials(pc.phone)).toBe(true);
  }, 20_000);
});
