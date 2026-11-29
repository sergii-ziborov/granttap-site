import { json, readBody } from "./http.mjs";
import { sessionCookie } from "../../worker/account/http.ts";
import { nodeHeaders } from "../../worker/account/devices/client.ts";
import { automaticAccountOf, connectAction, isConnectAction, provedAfterPut, provenMachine }
  from "../../worker/account/credential-entry/index.ts";

export { isConnectAction };

/** Whether the request's computer proved the machine ID it names, after this PUT (`provedAfterPut`). */
export async function machineProved(current, machineId, req, machines) {
  try { return await provedAfterPut(current, machineId, nodeHeaders(req.headers), machines); }
  catch { return false; }
}

/**
 * The page's passkey or login sign-in, and adding the first passkey or login to the computer's automatic
 * account. The decision itself is `connectAction`, shared with the Worker; this saves the row and answers.
 */
export async function completeConnectAction(req, res, id, action, { records, auth, machines, db }) {
  const answer = await connectAction(action, records.read(id),
    { headers: nodeHeaders(req.headers), body: await readBody(req) }, { auth, machines, db });
  if (answer.row) records.write(id, answer.row);
  if (answer.token) res.setHeader("set-cookie", sessionCookie(answer.token));
  json(res, answer.status, answer.body);
}

/** Whether the request's computer proved it is in an automatic account, so the page offers a passkey or login. */
export async function accountAutomatic(row, db) {
  if (!db || row.decision) return false;
  try { return Boolean(await automaticAccountOf(db, provenMachine(row))); }
  catch { return false; }
}
