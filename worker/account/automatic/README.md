# Automatic accounts and pairing grants

Public entry: `routeAutomaticAccounts` in `index.ts`, tried in `handleAccountApi`
before the machine API. These routes let a computer that is not signed in show
a pairing QR that also signs the scanning phone and the computer in to one
GrantTap account, over HTTPS to this service and never through the relay.

`POST /api/account/machines/automatic` (no session, native only: refused with
403 when `Origin` or `Sec-Fetch-Site` is present) takes `{ "name" }` (1-80
characters, no control characters) and answers `201 { accountId, machineId,
machineToken, automatic: true }`. One transaction writes an `accounts` row, its
`account_automatic` marker and the computer's `account_machines` row. The
machine token is returned once and stored as a SHA-256 hash, like any machine
token. Limits per fifteen minutes (`reserveAttempts`): 10 new accounts per
address, where an IPv6 address counts as its /64; 100 per network (an IPv4 /24
or an IPv6 /48); 3,000 overall. Then `429 { code: "rate_limited" }`; nginx adds
2 requests per second per address. Each counter scope has its own 10,000-row
cap, so a flood of new accounts cannot refuse password sign-in its counters, and
a request one limit refuses uses up none of the others (`reserveAttempts` is all
or nothing): a network at its cap leaves no address counters behind.
`origin_hash` is an HMAC of the address with the
account storage key, kept only to review abuse, and null without that key.

An account is *automatic* while it has the marker and no passkey and no
password (`automaticAccountSql` in `../machines.ts`, `isAutomatic` in
`../merge`). `GET machine/identity` and `GET machine/requests` carry
`accountId` and `automatic`, so a computer notices within one poll that a scan
or a merge moved it.

`POST /api/account/machine/pairing-grants` (Bearer machine token) answers
`201 { grant, expiresAt }`: 32 random bytes in base64url (43 characters), valid
15 minutes, stored only as a SHA-256 hash in `account_pairing_grants`. A
computer holds at most five open grants (`429` beyond); a revoked machine gets
`401`. The grant names the machine, not an account: the account is the
machine's own at the moment the grant is redeemed. The computer seals it into
the pairing mailbox payload, never into the visible QR link.

`POST /api/account/pairing-grants/redeem` (native only, optional Bearer phone
session, body `{ grant }`; per fifteen minutes 60 per address, an IPv6 /64, and
300 per network, an IPv4 /24 or an IPv6 /48, so one /48 cannot fill the
address counters every redemption shares) decides by the phone's session,
whether each account is automatic, and whether it holds anything besides the
one device in question:

| phone session | computer's account P | answer |
| --- | --- | --- |
| none | automatic, holds only this computer | `joined`, full session in P |
| none | anything else | `joined`, delegated session in P |
| A == P | | `same` |
| A automatic or with a credential, full | P automatic, holds only this computer | `computer_joined`: P is merged into A |
| A automatic or with a credential, full | P automatic, holds more | `computer_joined`: only this computer moves to A |
| A automatic, full, holds only this phone's session | P has a credential | `phone_joined`: A is merged into P; the phone's session becomes delegated |
| A automatic, full, holds more | P has a credential | `409 sign_in_to_merge`, nothing changes |
| A has a credential | P has a credential, A != P | `409 different_account`, nothing changes |
| A delegated or a sign-in token | P != A, either automatic | `403 full_session_required` |

"Holds more" is anything besides that one device: another unrevoked computer,
another live session, a purchase or tester grant, a sign-in token or a web key
(`nothingElseHeld` in `../merge`). Every success is
`200 { outcome, accountId, machineId, automatic }`, where `accountId` and
`automatic` describe the account both devices are in now; `joined` adds
`delegated` and `token`. The `joined` session has `signIn: "pairing"`.

A computer never mints a full session of an account whose credential it never
presented, and whoever scans a QR they saw neither receives the owner's other
devices or subscription nor brings their own into the owner's account:

- A computer's automatic account that holds more than the scanned computer is
  not merged; only the scanned computer moves.
- A phone's automatic account that holds more than that phone's session (its
  computers, a purchase, another phone) is never merged into an account with a
  credential by a scan, whatever the phone sends. `409 { code:
  "sign_in_to_merge", accountId: P, machineId }` leaves the grant open; the
  person brings it all along by signing in to P with its passkey or login on
  that phone (`X-GrantTap-Current-Session`, `../credential-entry`). There is no
  confirmation step any more; a `confirm` field is ignored.
- A delegated session cannot reach the account's other computers either
  (`isLimitedSession` in `../auth.ts`): a computer that redeems its own grant
  gets nothing it did not have. A second device of the same person joins with a
  device invitation from a signed-in phone, or signs in with the account's
  passkey or login.

Each write checks again, inside its own transaction, the state its decision saw:
the grant is open and its machine is in the account the decision saw, and,
where the decision relied on it, that the account still holds nothing besides
the one device (the merge condition, or the `INSERT` of a full session). A scan,
a phone or a purchase that arrives in between makes the write find nothing, and
the second look decides again.

A refused or failed answer leaves the grant usable. An expired or used grant,
or one whose computer was revoked, is `410 grant_expired`; a Bearer that is sent
but not valid is `401`; a sign-in token or any other delegated session cannot
join accounts (`403 full_session_required`). When another change wins the race
twice the answer is `503 unavailable` and nothing changed.

`purgeAutomaticAccounts` (`gc.ts`) runs in the Hetzner server's ten-minute
purge. It drops expired grants and deletes up to 200 automatic accounts per run
that are at least 30 days old and have no credential, no Apple receipt, no live
tester grant, no live sign-in token, no live session and no computer (not
revoked) seen in 30 days. Their computers' tokens
go with them; such a computer creates a new automatic account the next time it
shows a QR.

Relay coverage is unchanged: an automatic account without a subscription is
refused at admission with `403 no_subscription`.

Tests: `tests/create.test.ts`, `tests/grants.test.ts`, `tests/redeem.test.ts`
(every outcome, single use, the refusals, limits, native only),
`tests/limited.test.ts` (what a delegated session and an account's first
credential leave), `tests/races.test.ts` (each write rechecks a stale
decision), `tests/flows.test.ts` (the owner's QR sign-in flows end to end, and
the two takeovers it must not allow), `tests/gc.test.ts`.

Copyright (c) 2026 Serhii Ziborov. See the GrantTap Commercial Source License in the repository root.
