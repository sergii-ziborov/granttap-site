// @vitest-environment node
import { describe, expect, it } from "vitest";
import { entryFixture, PASSWORD } from "./fixture";

type Summary = { automatic: boolean; methods: { passkeys: number; password: string | null } };

describe("a login and password on a device of an automatic account", () => {
  it("signing in merges the automatic account into the login's account and ends the old session", async () => {
    const f = await entryFixture();
    const owner = await f.passwordAccount("owner.fixture");
    const pc = await f.automaticPhone();
    const response = await f.native("password/sign-in", { login: "owner.fixture", password: PASSWORD },
      { headers: { "x-granttap-current-session": pc.phone } });
    expect(response.status).toBe(200);
    const body = await response.json() as Record<string, unknown>;
    expect(body).toMatchObject({ accountId: owner.accountId, merged: true });
    expect(body.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(await f.auth.accountForToken(pc.phone)).toBeNull();
    expect(await f.machines.identity(pc.machineToken)).toEqual({ accountId: owner.accountId, machineId: pc.machineId,
      automatic: false });
  });

  it("signing in without an automatic current session merges nothing", async () => {
    const f = await entryFixture();
    const owner = await f.passwordAccount("owner.fixture"), other = await f.passwordAccount("other.fixture");
    const pc = await f.automaticPhone();
    for (const headers of [{ "x-granttap-current-session": other.token }, {}] as Array<Record<string, string>>) {
      const body = await (await f.native("password/sign-in", { login: "owner.fixture", password: PASSWORD },
        { headers })).json() as Record<string, unknown>;
      expect(body.merged).toBeUndefined();
    }
    const wrong = await f.native("password/sign-in", { login: "owner.fixture", password: "Not the fixture passphrase" },
      { headers: { "x-granttap-current-session": pc.phone } });
    expect(wrong.status).toBe(401);
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId, automatic: true });
    expect(await f.auth.accountForToken(other.token)).toBe(other.accountId);
    expect(await f.auth.accountForToken(owner.token)).toBe(owner.accountId);
  }, 20_000);

  it("a full session of an automatic account adds its first login and password to that account", async () => {
    const f = await entryFixture();
    const pc = await f.automaticPhone();
    const saved = await f.native("password/credential", { login: "kept.fixture", password: PASSWORD }, { token: pc.phone });
    expect(saved.status).toBe(200);
    const session = await saved.json() as { accountId: string; token: string };
    expect(session.accountId).toBe(pc.accountId);
    expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: pc.accountId, automatic: false });
    const summary = await (await f.native("summary", undefined, { method: "GET", token: session.token })).json() as Summary;
    expect(summary).toMatchObject({ automatic: false, methods: { passkeys: 0, password: "kept.fixture" } });
    expect((await f.native("password/sign-in", { login: "kept.fixture", password: PASSWORD })).status).toBe(200);
  });
});

describe("the account's own description", () => {
  it("says automatic in me and summary until the account has a credential", async () => {
    const f = await entryFixture();
    const pc = await f.automaticPhone();
    expect(await (await f.native("me", undefined, { method: "GET", token: pc.phone })).json())
      .toEqual({ accountId: pc.accountId, automatic: true });
    expect(await (await f.native("summary", undefined, { method: "GET", token: pc.phone })).json())
      .toMatchObject({ accountId: pc.accountId, automatic: true, methods: { passkeys: 0, password: null } });
    const owner = await f.credentialed();
    expect(await (await f.native("me", undefined, { method: "GET", token: owner.phone })).json())
      .toEqual({ accountId: owner.accountId, automatic: false });
    expect((await (await f.native("summary", undefined, { method: "GET", token: owner.phone })).json() as Summary).automatic)
      .toBe(false);
  });
});
