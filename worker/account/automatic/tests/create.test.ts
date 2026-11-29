// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { automaticFixture } from "./fixture";

describe("a computer's automatic account", () => {
  it("creates an account with no credential and this computer's machine token in it", async () => {
    const f = await automaticFixture();
    const created = await f.computer("  Office PC ");
    expect(created).toMatchObject({ automatic: true });
    expect(created.accountId).toMatch(/^[0-9a-f-]{36}$/);
    expect(created.machineToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(Object.keys(created).sort()).toEqual(["accountId", "automatic", "machineId", "machineToken"]);

    const identity = await f.native("machine/identity", undefined, { token: created.machineToken, method: "GET" });
    expect(await identity.json()).toEqual({ accountId: created.accountId, machineId: created.machineId, automatic: true });
    const requests = await f.native("machine/requests", undefined, { token: created.machineToken, method: "GET" });
    expect(await requests.json()).toEqual({ accountId: created.accountId, automatic: true, requests: [] });
    expect(await f.machines.list(created.accountId)).toMatchObject([{ id: created.machineId, name: "Office PC" }]);
    const row = f.sqlite.sqlite.prepare("SELECT origin_hash FROM account_automatic WHERE account_id=?")
      .get(created.accountId) as { origin_hash: string };
    expect(row.origin_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(row.origin_hash).not.toBe(createHash("sha256").update("203.0.113.7").digest("hex"));
  });

  it("stops being automatic once the account has a passkey or a password", async () => {
    const f = await automaticFixture();
    const passkey = await f.computer();
    f.sqlite.sqlite.prepare("INSERT INTO passkeys(id,account_id,public_key,counter,transports) VALUES('key',?,'AQ',0,'[]')")
      .run(passkey.accountId);
    expect(await f.machines.identity(passkey.machineToken)).toMatchObject({ automatic: false });
    const password = await f.computer();
    f.sqlite.sqlite.prepare("INSERT INTO account_password_credentials(account_id,login,password_hash,updated_at) VALUES(?,'office','x',0)")
      .run(password.accountId);
    expect(await f.machines.pending(password.machineToken)).toMatchObject({ automatic: false });
  });

  it("is refused to browsers, to bad names and to other methods", async () => {
    const f = await automaticFixture();
    const browser = await f.native("machines/automatic", { name: "PC" }, { headers: { origin: "https://granttap.com" } });
    expect(browser.status).toBe(403);
    expect(await browser.json()).toMatchObject({ code: "native_only" });
    expect((await f.native("machines/automatic", { name: "PC" }, { headers: { "sec-fetch-site": "none" } })).status).toBe(403);
    expect((await f.native("machines/automatic", { name: "\u0007" })).status).toBe(400);
    expect((await f.native("machines/automatic", { name: "x".repeat(81) })).status).toBe(400);
    expect((await f.native("machines/automatic", {})).status).toBe(400);
    expect((await f.native("machines/automatic", undefined, { method: "GET" })).status).toBe(405);
    expect(f.count("SELECT COUNT(*) AS count FROM accounts")).toBe(0);
  });

  it("allows ten new accounts per address in fifteen minutes, and caps everyone together", async () => {
    const f = await automaticFixture();
    for (let index = 0; index < 10; index++) await f.computer(`PC ${index}`);
    const limited = await f.native("machines/automatic", { name: "PC" });
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("900");
    expect(await limited.json()).toMatchObject({ code: "rate_limited" });
    expect((await f.native("machines/automatic", { name: "PC" }, { ip: "198.51.100.4" })).status).toBe(201);

    const bucket = "automatic-account-all:" + createHash("sha256").update("all").digest("hex");
    f.sqlite.sqlite.prepare("UPDATE account_password_attempts SET attempts=3000 WHERE bucket=?").run(bucket);
    expect((await f.native("machines/automatic", { name: "PC" }, { ip: "192.0.2.80" })).status).toBe(429);
    expect(f.count("SELECT COUNT(*) AS count FROM account_automatic")).toBe(11);
  });

  it("counts an IPv6 /64 as one address and caps a network, so one network cannot use up the overall budget", async () => {
    const f = await automaticFixture();
    const create = (ip: string) => f.native("machines/automatic", { name: "PC" }, { ip });
    for (let index = 0; index < 10; index++) expect((await create(`2001:db8:0:1::${index + 1}`)).status).toBe(201);
    expect((await create("2001:0db8:0000:0001:ffff:0:0:1")).status).toBe(429);
    // Every other /64 of the same /48 adds up to a hundred.
    for (let index = 0; index < 90; index++) expect((await create(`2001:db8:0:${(index + 2).toString(16)}::1`)).status).toBe(201);
    expect((await create("2001:db8:0:ff::1")).status).toBe(429);
    expect((await create("2001:db8:1::1")).status).toBe(201);
    expect((await create("::ffff:198.51.100.20")).status).toBe(201);
  }, 20_000);

  it("keeps no address hash without a storage key and answers 503 when the account cannot be written", async () => {
    const f = await automaticFixture(null);
    const created = await f.computer();
    expect(f.sqlite.sqlite.prepare("SELECT origin_hash FROM account_automatic WHERE account_id=?").get(created.accountId))
      .toEqual({ origin_hash: null });
    f.sqlite.sqlite.exec("DROP TABLE account_automatic");
    const failed = await f.native("machines/automatic", { name: "PC" }, { ip: "198.51.100.9" });
    expect(failed.status).toBe(503);
    expect(f.count("SELECT COUNT(*) AS count FROM accounts")).toBe(1);
  });
});
