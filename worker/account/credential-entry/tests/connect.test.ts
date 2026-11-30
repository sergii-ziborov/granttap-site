// @vitest-environment node
import type { D1Database } from "@cloudflare/workers-types";
import { describe, expect, it } from "vitest";
import { reservePasswordAttempt } from "../../password-access/rate-limit";
import { connectAction } from "../connect";
import { entryFixture, PASSWORD } from "./fixture";

type Page = Awaited<ReturnType<typeof entryFixture>>;
const passkeyOf = async (f: Page, accountId: string) =>
  ({ ceremonyId: (await f.auth.authenticationOptions()).ceremonyId, response: { id: `passkey-${accountId}` } });

describe("signing the connect page's computer in", () => {
  it("merges an automatic account that holds only this computer into the passkey's account, keeping machine and token", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const pc = await f.computer();
    const answer = await f.page("passkey", f.row(pc.machineId), await passkeyOf(f, owner.accountId));
    expect(answer).toMatchObject({ status: 200, body: { ok: true, decision: "passkey", outcome: "merged" } });
    expect(answer.row).toMatchObject({ decision: "passkey", accountId: owner.accountId, machineId: pc.machineId,
      purpose: "account-link", computerName: "Office PC" });
    expect(answer.row?.machineToken).toBeUndefined();
    expect(await f.auth.accountForToken(answer.token!)).toBe(owner.accountId);
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: owner.accountId, automatic: false });
    expect(f.count("SELECT COUNT(*) AS count FROM accounts WHERE id=?", pc.accountId)).toBe(0);
  });

  it("moves only the computer when its automatic account also holds a phone or other computers", async () => {
    const f = await entryFixture();
    const other = await f.credentialed();
    const home = await f.automaticPhone("Home PC"), laptop = await f.computer("Laptop");
    expect((await f.redeem(await f.grant(laptop.machineToken), home.phone)).body.outcome).toBe("computer_joined");
    // Whoever holds the laptop's own connect page signs in there with their own passkey: the laptop goes alone.
    expect(await f.page("passkey", f.row(laptop.machineId), await passkeyOf(f, other.accountId)))
      .toMatchObject({ status: 200, body: { outcome: "moved" } });
    expect(await f.machines.identity(laptop.machineToken)).toMatchObject({ accountId: other.accountId });
    expect(await f.machines.identity(home.machineToken)).toMatchObject({ accountId: home.accountId, automatic: true });
    expect(await f.auth.accountForToken(home.phone)).toBe(home.accountId);
    expect(await f.auth.canManageCredentials(home.phone)).toBe(true);
    // Approving a coding app takes a computer out of a shared automatic account the same way, alone.
    const desk = await f.computer("Desk");
    expect((await f.redeem(await f.grant(desk.machineToken), home.phone)).body.outcome).toBe("computer_joined");
    const consent = await f.page("passkey", { ...f.row(desk.machineId), purpose: undefined },
      await passkeyOf(f, other.accountId));
    expect(consent.body.outcome).toBe("moved");
    expect(await f.machines.list(home.accountId)).toHaveLength(1);
  });

  it("moves only a computer of a credentialed account, and keeps a computer already in the account", async () => {
    const f = await entryFixture();
    const from = await f.credentialed(), into = await f.credentialed();
    const moved = await f.page("passkey", f.row(from.machineId), await passkeyOf(f, into.accountId));
    expect(moved.body.outcome).toBe("moved");
    expect(moved.row).toMatchObject({ accountId: into.accountId, machineId: from.machineId });
    expect(await f.machines.owner(from.machineId)).toBe(into.accountId);
    expect(f.count("SELECT COUNT(*) AS count FROM accounts WHERE id=?", from.accountId)).toBe(1);
    const same = await f.page("passkey", f.row(into.machineId), await passkeyOf(f, into.accountId));
    expect(same.body.outcome).toBe("same");
  });

  it("approving a coding app merges an automatic account but never takes a computer from another account", async () => {
    const f = await entryFixture();
    const from = await f.credentialed(), into = await f.credentialed();
    const consent = (machineId: string) => ({ ...f.row(machineId), purpose: undefined });
    const sessions = f.count("SELECT COUNT(*) AS count FROM sessions");
    expect(await f.page("passkey", consent(from.machineId), await passkeyOf(f, into.accountId)))
      .toEqual({ status: 409, body: { error: "This Mac is linked to another GrantTap account." } });
    expect(await f.machines.owner(from.machineId)).toBe(from.accountId);
    expect(f.count("SELECT COUNT(*) AS count FROM sessions")).toBe(sessions);
    const pc = await f.computer();
    expect((await f.page("passkey", consent(pc.machineId), await passkeyOf(f, into.accountId))).body.outcome)
      .toBe("merged");
    expect((await f.page("passkey", consent(into.machineId), await passkeyOf(f, into.accountId))).body.outcome)
      .toBe("same");
  });

  it("takes no computer from another account by a machine ID the computer did not prove", async () => {
    const f = await entryFixture();
    const attacker = await f.credentialed(), victim = await f.credentialed();
    const pc = await f.automaticPhone("Victim PC");
    for (const machineId of [pc.machineId, victim.machineId]) {
      const sessions = f.count("SELECT COUNT(*) AS count FROM sessions");
      expect(await f.page("passkey", f.row(machineId, false), await passkeyOf(f, attacker.accountId)))
        .toEqual({ status: 409, body: { error: "This Mac is linked to another GrantTap account." } });
      expect(f.count("SELECT COUNT(*) AS count FROM sessions")).toBe(sessions);
    }
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId, automatic: true });
    expect(await f.machines.owner(victim.machineId)).toBe(victim.accountId);
    for (const action of ["add-passkey-options", "add-password"] as const) {
      expect(await f.page(action, f.row(pc.machineId, false), { login: "intruder.fixture", password: PASSWORD }))
        .toEqual({ status: 409, body: { error: "Update GrantTap on this computer, then open this page from it again." } });
    }
    expect(f.count("SELECT COUNT(*) AS count FROM account_password_credentials")).toBe(0);
    // A computer already in the signed-in account still answers `same`, as before accounts could merge.
    const same = await f.page("passkey", f.row(attacker.machineId, false), await passkeyOf(f, attacker.accountId));
    expect(same).toMatchObject({ status: 200, body: { outcome: "same" } });
  });

  it("registers a computer the page does not name, or one no longer linked, and hands its token over once", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const fresh = await f.page("passkey", f.row(), await passkeyOf(f, owner.accountId));
    expect(fresh.body.outcome).toBe("registered");
    expect(fresh.row?.machineToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(await f.machines.identity(fresh.row!.machineToken!)).toMatchObject({ accountId: owner.accountId,
      machineId: fresh.row!.machineId });
    const pc = await f.computer();
    await f.machines.revokeSelf(pc.machineToken);
    const relinked = await f.page("passkey", { ...f.row(pc.machineId), machineToken: "stale" },
      await passkeyOf(f, owner.accountId));
    expect(relinked.body.outcome).toBe("registered");
    expect(relinked.row?.machineId).not.toBe(pc.machineId);
    expect(relinked.row?.machineToken).not.toBe("stale");
  });

  it("signs in with a login and password the same way, with the password sign-in's answers and limits", async () => {
    const f = await entryFixture();
    const owner = await f.passwordAccount("owner.fixture");
    const pc = await f.computer();
    const row = f.row(pc.machineId);
    expect(await f.page("password", row, { login: "owner.fixture", password: "Not the fixture passphrase" }))
      .toMatchObject({ status: 401, body: { error: "The login or password is incorrect." } });
    expect(await f.page("password", row, { login: "missing.fixture", password: PASSWORD })).toMatchObject({ status: 401 });
    expect((await f.page("password", row, { login: "x", password: PASSWORD })).status).toBe(400);
    expect((await f.page("password", row, { login: "owner.fixture", password: "p".repeat(129) })).status).toBe(400);
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId });
    const signed = await f.page("password", row, { login: "OWNER.fixture", password: PASSWORD });
    expect(signed).toMatchObject({ status: 200, body: { outcome: "merged" },
      row: { decision: "passkey", accountId: owner.accountId, machineId: pc.machineId } });
    expect(await f.auth.canManageCredentials(signed.token!)).toBe(true);
    // Twelve attempts per login in fifteen minutes, counted with password/sign-in's: three are used above.
    for (let attempt = 0; attempt < 9; attempt++) await reservePasswordAttempt(f.db, "owner.fixture", "192.0.2.50");
    expect(await f.page("password", row, { login: "owner.fixture", password: PASSWORD }))
      .toEqual({ status: 429, body: { error: "Too many sign-in attempts. Try again later." } });
  }, 20_000);

  it("refuses another origin, a missing service or row, an older computer and a decided request", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const body = await passkeyOf(f, owner.accountId);
    expect(await f.page("passkey", f.row(), body, { origin: "https://evil.example" }))
      .toMatchObject({ status: 403, body: { error: "Passkey approval requires this website." } });
    expect((await f.page("password", f.row(), body, { origin: "https://evil.example" })).body.error)
      .toBe("Sign in on granttap.com.");
    const call = { headers: new Headers({ origin: "https://granttap.com" }), body };
    expect((await connectAction("passkey", f.row(), call, {})).status).toBe(503);
    expect((await f.page("passkey", undefined, body)).status).toBe(404);
    expect((await f.page("passkey", { ...f.row(), passkeyCapable: false }, body)).status).toBe(409);
    expect((await f.page("passkey", { ...f.row(), requestSecret: undefined }, body)).status).toBe(409);
    expect((await connectAction("passkey", f.row(), call, { auth: f.auth })).status).toBe(409);
    expect((await f.page("passkey", { ...f.row(), decision: "approve" }, body)).status).toBe(409);
    expect((await f.page("passkey", f.row(), { ceremonyId: "bad", response: {} })).status).toBe(400);
    expect((await f.page("passkey", f.row(), null)).status).toBe(400);
    expect((await f.page("passkey", f.row(), [])).status).toBe(400);
    expect((await f.page("passkey", f.row(), body)).status).toBe(200);
    expect((await f.page("passkey", f.row(), body)).status).toBe(401);
  });

  it("leaves no browser session behind when the computer cannot be linked, and answers 503 on a failure", async () => {
    const f = await entryFixture();
    const owner = await f.passwordAccount("owner.fixture");
    const sessions = f.count("SELECT COUNT(*) AS count FROM sessions");
    const unnamed = await f.page("password", { ...f.row(), computerName: "\u0001" }, { login: "owner.fixture",
      password: PASSWORD });
    expect(unnamed).toMatchObject({ status: 503, body: { error: "Computer link unavailable." } });
    expect(unnamed.row).toBeUndefined();
    expect(f.count("SELECT COUNT(*) AS count FROM sessions")).toBe(sessions);
    const broken = { prepare: () => { throw new Error("database unavailable"); } } as unknown as D1Database;
    const failed = await connectAction("add-passkey-options", f.row(owner.accountId), {
      headers: new Headers({ origin: "https://granttap.com" }), body: {} }, { ...f.services, db: broken });
    expect(failed).toEqual({ status: 503, body: { error: "Account sign-in is temporarily unavailable." } });
  });
});
