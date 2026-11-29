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
cap, so a flood of new accounts cannot refuse password sign-in its counters.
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
session, body `{ grant, confirm? }`; 60 per address, an IPv6 /64, per fifteen
minutes) decides by the phone's session and whether each account is automatic:

| phone session | computer's account P | answer |
| --- | --- | --- |
| none | any | `joined`: a new session in P (`token`), full only while P is automatic and holds nothing but this computer |
| A == P | | `same` |
| A, any (full) | P automatic | `computer_joined`: P is merged into A when it holds only this computer; otherwise only this computer moves to A |
| A automatic (full) | P has a credential | `phone_joined`: A is merged into P; first `409 confirm_merge` when A holds a computer or a purchase and `confirm` is not `true` |
| A has a credential | P has a credential, A != P | `409 different_account` |

Every success is `200 { outcome, accountId, machineId, automatic }`, where
`accountId` and `automatic` describe the account both devices are in now;
`joined` adds `delegated` and `token`. The `joined` session has
`signIn: "pairing"`; it is full only while P is automatic and holds nothing but
this computer, and delegated otherwise: a computer never mints a full session of
an account whose credential it never presented, and whoever scans a QR they saw
does not receive the owner's other devices or subscription. A delegated session
cannot reach the account's other computers either (`isLimitedSession` in
`../auth.ts`): a computer that redeems its own grant gets nothing it did not
have. A second device of the same person joins with a device invitation from a
signed-in phone, or signs in with the account's passkey or login. Its creation
and the use of the grant are one transaction, guarded by the state the decision
saw. A merge or a move and the use of the grant are also one transaction
(`mergeAccounts` or `moveMachine` with a condition).

A computer's automatic account that holds anything besides the scanned
computer (another computer, a live session, a purchase or tester grant, a
sign-in token or a web key, `accountHoldings` in `store.ts`) is not merged: a
person who scans a QR they saw must not receive the owner's other devices or
subscription. A phone's automatic account that holds a computer, a purchase or a
tester grant is merged only with `confirm: true`; the first answer is
`409 { code: "confirm_merge", accountId: P, machineId, computers, subscription }`
and leaves the grant open, because a merge cannot be undone and Apple keeps the
purchase bound to the merged account's ID.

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
(every outcome, single use, confirmation, limits, native only),
`tests/limited.test.ts` (what a delegated session and an account's first
credential leave), `tests/races.test.ts`, `tests/gc.test.ts`.

Copyright (c) 2026 Serhii Ziborov. See the GrantTap Commercial Source License in the repository root.
