// @vitest-environment node
import { describe, expect, it } from "vitest";
import { entryFixture, PASSWORD } from "../../credential-entry/tests/fixture";

type Entry = Awaited<ReturnType<typeof entryFixture>>;
const reach = async (f: Entry, machineId: string, token: string) => (await f.native(`machines/${machineId}/requests`,
  { phonePublicKey: Buffer.alloc(32, 7).toString("base64url") }, { token })).status;
const subscribe = (f: Entry, accountId: string) => f.sqlite.sqlite.prepare(`INSERT INTO account_subscriptions(original_id,
  account_id,transaction_id,product_id,seat_limit,purchase_date,signed_date,expires_at) VALUES(?,?,'t','p',2,0,0,0)`)
  .run(`apple-${accountId}`, accountId);

describe("signing in by a pairing QR, from start to end", () => {
  it("(a) a signed-in phone scans a new computer: the computer joins the phone's account", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed(), pc = await f.computer("New PC");
    expect(await f.redeem(await f.grant(pc.machineToken), owner.phone)).toEqual({ status: 200,
      body: { outcome: "computer_joined", accountId: owner.accountId, machineId: pc.machineId, automatic: false } });
    expect(await f.machines.identity(pc.machineToken)).toEqual({ accountId: owner.accountId, machineId: pc.machineId,
      automatic: false });
    expect(await reach(f, pc.machineId, owner.phone)).toBe(201);
  });

  it("(b) a phone with no sign-in joins a signed-in computer's account, limited to what it scanned", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const joined = await f.redeem(await f.grant(owner.machineToken));
    expect(joined.body).toMatchObject({ outcome: "joined", accountId: owner.accountId, delegated: true });
    const other = (await f.machines.register(owner.accountId, "Studio Mac"))!;
    expect(await reach(f, other.id, joined.body.token as string)).toBe(403);
  });

  it("(c) neither signed in: one automatic account, then the phone's passkey brings everything into its account",
    async () => {
      const f = await entryFixture();
      const owner = await f.credentialed();
      const home = await f.computer("Home PC");
      const joined = await f.redeem(await f.grant(home.machineToken));
      expect(joined.body).toMatchObject({ outcome: "joined", accountId: home.accountId, automatic: true, delegated: false });
      const phone = joined.body.token as string;
      const laptop = await f.computer("Laptop");
      expect((await f.redeem(await f.grant(laptop.machineToken), phone)).body.outcome).toBe("computer_joined");
      subscribe(f, home.accountId);
      // The phone proves it holds the automatic account's full session: computers and subscription come along.
      const signed = await f.signInWithPasskey(owner.accountId, phone);
      expect(await signed.json()).toMatchObject({ accountId: owner.accountId, merged: true });
      for (const pc of [home, laptop]) {
        expect(await f.machines.identity(pc.machineToken)).toMatchObject({ accountId: owner.accountId, automatic: false });
      }
      expect(f.count("SELECT COUNT(*) AS count FROM account_subscriptions WHERE account_id=?", owner.accountId)).toBe(1);
      expect(await f.auth.accountForToken(phone)).toBeNull();
    });

  it("(c) the same with a login and password on the phone", async () => {
    const f = await entryFixture();
    const owner = await f.passwordAccount("owner.fixture");
    const home = await f.computer("Home PC");
    const phone = (await f.redeem(await f.grant(home.machineToken))).body.token as string;
    const signed = await f.native("password/sign-in", { login: "owner.fixture", password: PASSWORD },
      { headers: { "x-granttap-current-session": phone } });
    expect(await signed.json()).toMatchObject({ accountId: owner.accountId, merged: true });
    expect(await f.machines.identity(home.machineToken)).toMatchObject({ accountId: owner.accountId });
  });

  it("a computer of a multi-device automatic account signs in alone; its owner's phone then brings the rest",
    async () => {
      const f = await entryFixture();
      const owner = await f.credentialed();
      const home = await f.automaticPhone("Home PC"), laptop = await f.computer("Laptop");
      expect((await f.redeem(await f.grant(laptop.machineToken), home.phone)).body.outcome).toBe("computer_joined");
      const moved = await f.native("machine/sign-in", { accountToken: owner.phone }, { token: laptop.machineToken });
      expect(await moved.json()).toMatchObject({ outcome: "moved", accountId: owner.accountId });
      expect(await f.machines.identity(home.machineToken)).toMatchObject({ accountId: home.accountId });
      expect(await (await f.signInWithPasskey(owner.accountId, home.phone)).json()).toMatchObject({ merged: true });
      expect(await f.machines.list(owner.accountId)).toHaveLength(3);
    });
});

describe("the two takeovers a QR sign-in must not allow", () => {
  it("one computer's token or connect page cannot take its automatic account's other devices or subscription",
    async () => {
      const f = await entryFixture();
      const attacker = await f.credentialed();
      const home = await f.automaticPhone("Victim's home PC"), laptop = await f.computer("Victim's laptop");
      expect((await f.redeem(await f.grant(laptop.machineToken), home.phone)).body.outcome).toBe("computer_joined");
      subscribe(f, home.accountId);
      const taken = await f.native("machine/sign-in", { accountToken: attacker.phone }, { token: laptop.machineToken });
      expect(await taken.json()).toMatchObject({ outcome: "moved" });
      // The victim keeps the home computer, the phone's full session and the subscription.
      expect(await f.machines.identity(home.machineToken)).toMatchObject({ accountId: home.accountId, automatic: true });
      expect(await f.auth.accountForToken(home.phone)).toBe(home.accountId);
      expect(await f.auth.canManageCredentials(home.phone)).toBe(true);
      expect(f.count("SELECT COUNT(*) AS count FROM account_subscriptions WHERE account_id=?", home.accountId)).toBe(1);
      expect(await reach(f, home.machineId, attacker.phone)).toBe(400);
      // Nor can the home computer's page make itself the account's only full sign-in.
      expect(await f.page("add-password", f.row(home.machineId), { login: "attacker.fixture", password: PASSWORD }))
        .toMatchObject({ status: 409, body: { code: "account_has_devices" } });
      expect(await f.auth.canManageCredentials(home.phone)).toBe(true);
    });

  it("a stranger's phone that scans the owner's QR cannot bring its computers into the owner's account", async () => {
    const f = await entryFixture();
    const owner = await f.credentialed();
    const strangerPc = await f.computer("Stranger's computer");
    const stranger = (await f.redeem(await f.grant(strangerPc.machineToken))).body.token as string;
    const code = await f.grant(owner.machineToken);
    for (const confirm of [undefined, true]) {
      const answer = await f.native("pairing-grants/redeem", { grant: code, confirm }, { token: stranger });
      expect(answer.status).toBe(409);
      expect(await answer.json()).toMatchObject({ code: "sign_in_to_merge" });
    }
    expect(await f.machines.identity(strangerPc.machineToken)).toMatchObject({ accountId: strangerPc.accountId });
    expect(await f.machines.list(owner.accountId)).toHaveLength(1);
    expect(await f.redeem(code, owner.phone)).toMatchObject({ status: 200, body: { outcome: "same" } });
  });
});
