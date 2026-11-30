# Credential entry

What happens when a passkey, a login and password, or a full account session is
entered on a device that is already in an account. An *automatic* account (a
computer's own account with no passkey and no password, see `../automatic`) is
merged into the account the credential proves when the device that enters it
proves it owns the whole automatic account: a phone holding its full session,
or a computer that is the only thing in it. A computer of an automatic account
that holds more (a phone, other computers, a purchase) moves alone, as does a
device of an account that has a credential. When the credential is new, it is
added to the automatic account instead, from a computer's page only while that
account holds nothing but the computer. Only an automatic account is ever
merged away (`../merge`).

## Computer sign-in with a session

`POST /api/account/machine/sign-in` (`routeMachineSignIn` in `index.ts`, tried in
`handleAccountApi` after the automatic-account routes). Native only. Bearer
machine token, body `{ "accountToken": "<full session of account X>" }`, for
example the GrantTap for Mac session.

| computer's account P | answer |
| --- | --- |
| X | `same` |
| automatic, holds only this computer | `merged`: P is merged into X |
| automatic, holds more (a phone, other computers, a purchase, a sign-in token or a web key) | `moved`: only this computer moves to X; the rest stays in P |
| has a credential, not X | `moved`: only this computer moves to X; its seat in P is released |

A machine token proves one computer, not the account around it: whoever holds
one computer of an automatic account never receives its other computers, the
owner's phone or its subscription. The owner's phone brings those along by
signing in itself (below). The merge checks "only this computer" again inside
its own transaction (`nothingElseHeld` in `../merge`), so a phone or a computer
that joins P meanwhile is never carried along: the second look then moves the
computer alone.

Success is `200 { accountId: X, machineId, outcome, automatic }`, where
`automatic` describes X. The machine ID and token stay in every case. Refusals:
`403 native_only` with `Origin` or `Sec-Fetch-Site`; `401` for a missing or
revoked machine token (the computer's sign-in, as every machine route answers);
`400 invalid` for a malformed `accountToken`; `403 sign_in_required` when it is
not a valid session; `403 full_session_required` for a sign-in token or
delegated session; `503 unavailable` when the computer was revoked meanwhile or
another change won twice. `signInMachine` (`computer.ts`) holds the decision and
retries once after a lost race.

## Passkey and password sign-in from an automatic account

`POST /api/account/authentication/verify` and `POST /api/account/password/sign-in`
accept `X-GrantTap-Current-Session: <session token>`, the session the device
held before. When it is a full session of an automatic account other than the
one signed in to, that account is merged into it, and the old session ends in
the same transaction: the device uses the session the answer returns. The answer
then carries `"merged": true`. Any other current session (one of an account with
a credential, a delegated or sign-in token session, the same account, an ended
or malformed token) merges nothing, and the sign-in answers as before.
`AccountAuth.mergeCurrentSession` decides; `D1AccountStore.mergeAutomatic` runs
`mergeAccounts` guarded by "the old session is still in the automatic account".
The device proves it owns the whole automatic account by holding its full
session (only the first phone to join a computer that held nothing else gets
one), so everything in it comes along: its computers, its purchases and its other
sessions, which become delegated. This is how the owner's phone brings a shared
automatic account into an existing account, and what
`409 sign_in_to_merge` from a pairing scan asks for.

## A first passkey for an automatic account

`POST /api/account/registration/options` with `Authorization: Bearer <full
session of an automatic account>` starts an `add-passkey` ceremony bound to that
account (`AccountAuth.sessionPasskeyOptions`). Any other request, with or without
a Bearer, starts the ordinary ceremony that creates a new account.
`POST /api/account/registration/verify` then inserts only the passkey, and only
while the account is still automatic, and answers `{ accountId, token }` for the
same account: the device keeps that token. In the same transaction every earlier
session of the account becomes delegated and its sign-in tokens, invitations and
QR browsers are dropped (`credentialBoundary` in `../merge`), so the new session
is the account's only full one. A ceremony of an account merged away meanwhile
is gone with it.

`POST /api/account/password/credential` already adds a first login and password
to the session's account; a full session of an automatic account may use it like
any full session. It signs every session of the account out, as before, and an
automatic account's first password also drops its sign-in tokens, invitations
and QR sign-in requests.

`GET /api/account/me` answers `{ accountId, automatic }` and `GET
/api/account/summary` carries `automatic`.

## The computer's connect page

`connectAction` (`connect.ts`, `connect-add.ts`) is shared by the Hetzner
service (`hetzner/connect`) and the Worker (`worker/connect-api.ts`), for
`POST /api/connect/requests/:id/<action>` from `https://granttap.com`.

Anyone can publish a connect request naming any machine ID, so the routes trust
the request's `machineId` only when the computer proved it: the `PUT` that set it
carried that machine's token in `X-GrantTap-Machine` (`provedAfterPut` in
`answers.ts`). The server records this as `machineVerified`, never takes it from
the snapshot, keeps it while later snapshots name the same machine, and drops it
when one names another. GET answers `accountAutomatic` and `accountShared` only
for a proved machine.

- `passkey` `{ ceremonyId, response }` and `password` `{ login, password }` sign
  the page's computer in to the account they prove (`linkComputer`), with
  `signInMachine`'s rules for a proved machine: its automatic account is merged
  into that account only while it holds nothing but this computer; otherwise,
  and when its account has a credential, only this computer moves. A move out of
  an account with a credential happens only on the account sign-in page
  (`purpose: "account-link"`); approving a coding app still answers `409` for a
  computer of another account with a credential, and moves one out of an
  automatic account alone. A machine ID that was not proved (an older GrantTap,
  or anyone else) is handled as before accounts could merge: `409` when it is in
  another account, `same` when it is already in this one. A computer the page
  does not name, or one no longer linked, is registered as a new computer of
  that account. `password` has the same rules, answers and limits as
  `password/sign-in`.
- `add-passkey-options` `{}`, `add-passkey` `{ ceremonyId, response }` and
  `add-password` `{ login, password }` give the proved computer's automatic
  account its first passkey or login, only while that account holds nothing but
  this computer. An account that also holds a phone, other computers or a
  purchase answers `409 { code: "account_has_devices", error }`: its first
  passkey or login is added on its phone, whose full session proves it owns the
  account; a computer's page never makes itself the only full sign-in of an
  account with more in it. A machine ID that was not proved answers `409`.
  `add-passkey` accepts only an add-passkey ceremony of that account. The
  passkey or login is written only while the account is still automatic and
  still holds nothing but this computer, checked in the same transaction
  (`D1AccountStore.addPasskey` with `onlyComputer`, `firstPassword`).
  Add-passkey ceremonies are limited to 30 per address, logins as
  `password/credential` limits them.

GET answers `accountAutomatic` (a proved machine in an automatic account) and
`accountShared` (that account holds more than this computer). The page offers a
first passkey or login only when `accountAutomatic` is true and `accountShared`
is false; for a shared account it sends the person to their phone.

Every success answers `200 { ok: true, decision: "passkey", outcome }` (`outcome`:
`same`, `merged`, `moved`, `registered` or `added`), sets the browser's session
cookie, and decides the row with `decision: "passkey"`, `accountId` (the account
the computer is in now) and its `machineId`. Only a newly registered computer
gets a `machineToken` in the row; every other computer keeps its own token and
confirms the move with `GET machine/identity`. A computer that cannot be linked
leaves no browser session behind.

## Trust

Whoever holds the computer's connect page, or its machine token, can sign that
computer in to their own account: the page is shared only with the person at
the computer. They get that one computer and nothing else of its account: an
automatic account comes along only when it holds nothing but this computer, and
a first passkey or login is added from the page only then. A computer of an
account with a credential moves to the account proved on its page, but only when
the computer itself proved its machine ID: a request that only names another
computer's ID changes nothing in that computer's account. Merges into an account
with a credential make the moved sessions delegated (`../merge`).

Tests: `tests/machine-sign-in.test.ts`, `tests/passkey.test.ts`,
`tests/password.test.ts`, `tests/connect.test.ts`, `tests/connect-add.test.ts`;
the takeovers and the owner's flows end to end in
`../automatic/tests/flows.test.ts`, stale decisions in
`../automatic/tests/races.test.ts`; the live Hetzner service in
`tests/hetzner-passkey.test.mjs`.

Copyright (c) 2026 Serhii Ziborov. See the GrantTap Commercial Source License in the repository root.
