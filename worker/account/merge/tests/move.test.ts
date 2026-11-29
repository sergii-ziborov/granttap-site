// @vitest-environment node
import { describe, expect, it } from "vitest";
import { ManagedSubscriptions } from "../../subscriptions";
import { moveMachine } from "..";
import { mergeFixture } from "./fixture";

const solo = "com.ziborov.granttap.personal.solo.monthly";
const phoneKey = Buffer.alloc(32, 9).toString("base64url");

describe("moving one computer to another account", () => {
  it("keeps its ID and token, releases its seat in the old account and lets the new one admit it", async () => {
    const f = mergeFixture();
    const before = f.account("passkey"), after = f.account("password");
    const machine = (await f.machines.register(before, "Mac"))!;
    const stays = (await f.machines.register(before, "Other Mac"))!;
    f.seat(machine.id, before); f.seat(stays.id, before);
    await f.machines.open(before, machine.id, phoneKey);
    f.sql(`INSERT INTO account_subscriptions(original_id,account_id,transaction_id,product_id,seat_limit,purchase_date,signed_date,expires_at)
      VALUES('original',?,'t',?,2,0,0,?)`, after, solo, Date.now() + 60_000);

    expect(await moveMachine(f.db, machine.id, after, 7_000)).toBe(true);
    expect(await f.machines.identity(machine.machineToken)).toEqual({ accountId: after, machineId: machine.id, automatic: false });
    expect(f.one("SELECT last_seen_at FROM account_machines WHERE id=?", machine.id)).toEqual({ last_seen_at: 7_000 });
    expect(f.all("SELECT computer_id FROM managed_computers")).toEqual([{ computer_id: stays.id }]);
    expect(f.one("SELECT COUNT(*) AS count FROM recovery_requests")).toEqual({ count: 0 });
    expect(await new ManagedSubscriptions(f.db).admit(after, machine.id)).not.toBeNull();
    expect(await f.machines.identity(stays.machineToken)).toMatchObject({ accountId: before });

    // Already there: nothing moves and its new seat stays.
    expect(await moveMachine(f.db, machine.id, after)).toBe(true);
    expect(f.one("SELECT account_id FROM managed_computers WHERE computer_id=?", machine.id)).toEqual({ account_id: after });
  });

  it("refuses a revoked computer and an account that does not exist, and changes nothing", async () => {
    const f = mergeFixture();
    const before = f.account("passkey"), after = f.account("passkey");
    const machine = (await f.machines.register(before, "Mac"))!;
    f.seat(machine.id, before);
    expect(await moveMachine(f.db, machine.id, "missing")).toBe(false);
    expect(f.one("SELECT COUNT(*) AS count FROM managed_computers")).toEqual({ count: 1 });
    await f.machines.revoke(before, machine.id);
    expect(await moveMachine(f.db, machine.id, after)).toBe(false);
    expect(f.one("SELECT account_id FROM account_machines WHERE id=?", machine.id)).toEqual({ account_id: before });
    expect(await moveMachine(f.db, "unknown", after)).toBe(false);
  });
});
