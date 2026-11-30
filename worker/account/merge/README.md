# Account merge

Internal, no HTTP route of its own. `index.ts` exports:

- `isAutomatic(db, accountId)`: the account has the `account_automatic` marker
  and no passkey and no password.
- `mergeAccounts(db, fromId, intoId, now?, condition?, after?)`: folds the
  automatic account `fromId` into `intoId`; `true` when merged.
- `moveMachine(db, machineId, intoId, now?, condition?, after?)`: moves one
  computer; `true` when it belongs to `intoId` afterwards.
- `credentialBoundary(db, accountId, condition?)`: the statements for the
  transaction that gives an automatic account its first passkey or password
  (`d1-store.ts` `addPasskey`, the connect page's `add-password`,
  `password-access/store.ts`), and that a merge into an account with a
  credential applies to what moves.
- `aliasTarget(db, id)`: the account an alias was merged into;
  `accountAliases(db, accountId)`: the IDs merged into an account.
- `nothingElseHeld(accountId, only?, now?)`: the condition "the account holds
  nothing but `only`" (one computer by `machineId`, or one phone session by
  `sessionHash`): no other unrevoked computer, no other live session, no
  purchase or tester grant, no sign-in token and no web key.
  `holdsNothingElse(db, accountId, only?, now?)` evaluates it now for a
  decision; `allOf(...conditions)` joins conditions for one write.

A caller that merges only because an account holds nothing but one device
passes `nothingElseHeld` as part of the merge's `condition`, so the merge
checks it again in its own transaction: a pairing scan (`../automatic`
`computerJoins`, `phoneJoins`), a computer's sign-in (`../credential-entry`
`signInMachine`), and the same condition guards a full `pairing` session and a
first passkey or login from a computer's connect page. Only a device that holds
the automatic account's full session (a phone's passkey or password sign-in
with `X-GrantTap-Current-Session`) merges it with everything in it.

Only an automatic account is ever merged away. A credentialed account is never
merged into another one: a device of a credentialed account that signs in to
another account moves alone (`moveMachine` for a computer), and so does a
computer of an automatic account that holds more than that computer.

## What a merge does

One `db.batch`, so one SQLite transaction. Its first statement inserts
`account_aliases(alias_id = from, account_id = into, merged_at)`; the account ID
comes from a subquery that is null, and so fails the whole batch, unless `from`
exists and is automatic, `into` exists and differs, `into` is still as
automatic as it was when the batch was built, and the caller's `condition`
holds (redemption passes "the grant is open and its machine is still in the
account the decision saw", and that the merged-away account still holds nothing
but the one device, and deletes the grant in `after`).

Every table of migrations 0001-0018 that holds an account ID, and what happens
to the rows of `from`:

| table | rows of `from` |
| --- | --- |
| `accounts` | deleted last |
| `passkeys`, `account_password_credentials` | none: `from` has no credential |
| `ceremonies` | deleted (an add-passkey ceremony bound to `from`) |
| `sessions` | moved; tokens keep working |
| `account_session_details` (by session) | moved with the session; delegated when `into` has a credential |
| `account_session_installations` | deleted: the hash includes the account ID; the app records it again |
| `account_login_tokens` (+ `account_login_token_sessions`) | moved, or deleted with their sessions when `into` has a credential |
| `account_machines` | moved; machine IDs and tokens keep working |
| `recovery_requests` | moved |
| `account_machine_endpoints`, `account_pairing_grants` (by machine) | follow their machine |
| `account_device_invites` | moved, or deleted when `into` has a credential |
| `account_qr_requests` | moved, or deleted when `into` has a credential |
| `managed_computers` | moved after every seat `into` already holds, in their order |
| `account_subscriptions`, `account_sandbox_subscriptions` | moved; receipts follow through the alias |
| `account_testflight_transactions` | moved |
| `account_beta_relay_grants` | moved unless `into` has one; the one that is active and lasts longer wins |
| `subscription_retention_grants` | moved unless `into` has one, which wins |
| `subscription_cancellation_feedback` | moved |
| `account_web_keys` | deleted: sealed with the account ID as AAD |
| `account_web_key_revocations` | moved, duplicates dropped |
| `account_automatic` | deleted with the account |
| `account_aliases` | aliases of `from` now point to `into` |

`runtime_faults` and `account_password_attempts` hold no account.

Into an account that has a credential, nothing of the automatic account may give
a full session of it (`credentialBoundary`): moved sessions become delegated,
and a session that never recorded its device, a browser signed in by QR (a
session that never presented the credential approved it) and a sign-in token's
session are signed out; sign-in tokens, device invitations and QR sign-in
requests are dropped. Into an automatic account everything moves as it is. The
same boundary applies when an automatic account gets its first passkey or
password: every earlier session becomes delegated, and the session made for the
new credential is the only full one.

Apple keeps the UUID a purchase was made with as `appAccountToken`.
`ManagedSubscriptions.receiptOwner` resolves it through `account_aliases`, so
`acceptable()`, reconciliation, retention pricing and the receipt and
notification routes accept a merged account's receipts for the account it
became. An account may then hold several purchases; `entitlement` uses the
active one with the most computers, so a refunded, expired or smaller purchase
brought in by a merge never replaces the plan the account had.

The relay hashes the account ID into its identity of a computer: after a merge
an in-place admission renewal closes with 4409, and the computer's next
admission with its new ticket is accepted.

## Moving one computer

`moveMachine` changes the machine's account, releases its seat in the account
it leaves (the `managed_computers` row is deleted, so the new account admits it
as a new seat), drops its pending recovery requests, and marks it seen, so the
new account's phones find it. Its ID, token, endpoint and open pairing grants
stay.

Tests: `tests/merge.test.ts` (every table, both directions, refusals),
`tests/move.test.ts`, `tests/receipts.test.ts`.

Copyright (c) 2026 Serhii Ziborov. See the GrantTap Commercial Source License in the repository root.
