import { randomUUID } from "node:crypto";
import { routeAccountApi } from "../../api";
import { AccountAuth, type PasskeyVerifier } from "../../auth";
import { automaticFixture } from "../../automatic/tests/fixture";
import { D1AccountStore } from "../../d1-store";
import { connectAction, type ConnectAction, type ConnectRow } from "../connect";

export const PASSWORD = "A fixture passphrase for testing 2026";
const base = "https://granttap.com/api/account/";

/** An authenticator that signs whatever it is asked: registration returns the credential ID it was given. */
export const passkeys: PasskeyVerifier = {
  register: async response => ({ verified: true,
    credential: { id: (response as { id: string }).id, publicKey: new Uint8Array([1]), counter: 0 } }),
  authenticate: async (_response, _challenge, credential) => ({ verified: true, newCounter: credential.counter + 1 }),
};

/**
 * The automatic-account fixture plus the passkey routes over the same database with `passkeys`, the computer's
 * connect page and a few ready-made people: a phone in a computer's automatic account, an account with a password.
 */
export async function entryFixture() {
  const f = await automaticFixture();
  const auth = new AccountAuth(new D1AccountStore(f.db), passkeys);
  const passkey = async (path: string, body?: unknown, headers: Record<string, string> = {}) =>
    (await routeAccountApi(new Request(base + path, { method: "POST",
      headers: { "content-type": "application/json", ...headers },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }) }), auth))!;
  /** A computer in its own automatic account and a phone signed in to it by scanning its QR. */
  const automaticPhone = async (name = "Office PC") => {
    const pc = await f.computer(name);
    const phone = (await f.redeem(await f.grant(pc.machineToken))).body.token as string;
    return { ...pc, phone };
  };
  const passwordAccount = async (login: string) => {
    const response = await f.native("password/register", { login, password: PASSWORD });
    if (response.status !== 201) throw new Error(`password account: ${response.status}`);
    return await response.json() as { accountId: string; token: string };
  };
  /** Signs in with the credentialed fixture account's passkey, optionally naming the session held before. */
  const signInWithPasskey = async (accountId: string, current?: string) => {
    const options = await auth.authenticationOptions();
    return passkey("authentication/verify", { ceremonyId: options.ceremonyId, response: { id: `passkey-${accountId}` } },
      current ? { "x-granttap-current-session": current } : {});
  };
  const services = { auth, machines: f.machines, db: f.db };
  /**
   * A one-use connect row as the computer publishes it, with or without its machine ID; `proven: false` is a row
   * whose PUT did not carry that machine's token (an older GrantTap, or someone else naming the machine).
   */
  const row = (machineId?: string, proven = true): ConnectRow & { purpose: string } => ({ purpose: "account-link",
    computerName: "Office PC", passkeyCapable: true, requestSecret: "s".repeat(43),
    ...(machineId ? { machineId, ...(proven ? { machineVerified: true } : {}) } : {}) });
  const page = (action: ConnectAction, current: ConnectRow | undefined, body: unknown, headers: Record<string, string> = {}) =>
    connectAction(action, current, { headers: new Headers({ origin: "https://granttap.com", "x-real-ip": "198.51.100.9",
      ...headers }), body }, services);
  return { ...f, auth, passkey, automaticPhone, passwordAccount, signInWithPasskey, services, row, page,
    id: () => randomUUID() };
}
