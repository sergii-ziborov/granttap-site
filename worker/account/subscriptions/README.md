# Managed subscription admission

GrantTap became a paid download on 2026-12-22 (see [`../app-purchases`](../app-purchases/README.md)). Its
verified App Store purchase is the account's lifetime access (`source: "purchase"`). Subscriptions are no longer
sold; the ones already bought keep working for builds up to 396, ranked before the purchase so those builds keep
reading their grant. **There are no computer seats any more:** every right admits any number of the account's
computers; only a computer its owner turned off stays out.

The authenticated entitlement endpoint shares an Apple-verified account plan
with linked clients for a five-minute authorization interval. Verified
introductory free-trial receipts retain Apple's expiry; app updates cannot
restart the trial. A paid plan takes precedence over temporary testing grants.
The optional App Store Server API key reconciles existing verified transaction
identities and missed revocations. Lookups have a six-second deadline and never
authorize another account or silently extend a missing Apple status.

`ManagedSubscriptions` persists Apple-verified Personal receipts and admits
stable account computer identities atomically. The authenticated machine token chooses its identity; clients
cannot supply one. Product IDs still report their former 2/5/15 `limit`, which older builds compare, but it is not
enforced. Receipts are bound to the account UUID
through `appAccountToken`, and newer signed Apple data supersedes old data. A
purchase made in an automatic account keeps that account's UUID at Apple after
the account is merged into another one (`../merge`); `receiptOwner` resolves it
through `account_aliases`, so acceptance, reconciliation and the receipt and
notification routes treat it as the merged-into account's purchase. An account
can then hold several purchases (one per original transaction): `entitlement`
uses the active one with the most computers, then the latest expiry, so a
refunded, expired or smaller purchase never hides the plan the account holds,
and `originalTransaction` names that purchase to Apple.

`POST machine/admission` refuses with 403 and a `code`: `no_subscription` when
the account has no purchase, plan, grant or App Review access; `seat_limit` (the
name MCP already reads) when it has one but the owner turned this computer off. An automatic account gets no relay time of
its own: without a subscription it is `no_subscription`.

Linked computers survive network failures; turning one off releases it. Expiry and refund
stop admission while preserving computer identity and local content. Relay
leases last at most five minutes. Separate beta grants have their own expiry and are not purchases;
operator revocation always wins. Self-hosted relays do not use this API.

Every build needs a subscription for the relay, TestFlight included; a TestFlight
build gets nothing for its app transaction (`subscriptions/testflight` answers
410 `subscription_required`). The receipt endpoint verifies a transaction as
Production first; one Apple signed for the Sandbox (TestFlight and App Review
purchases, Apple's free week included) is kept in `account_sandbox_subscriptions`
and grants the same plan and ticket (`source: "subscription"`). Sandbox purchases
are never sent to Apple's production API or offered retention pricing, and Apple
sends no sandbox renewals here: the app uploads each one. A production plan wins,
then a sandbox plan, then an operator's grant, then the App Review account listed
in `GRANTTAP_REVIEW_ACCOUNTS` (`../review-access.ts`), which is admitted without a
purchase as `source: "beta"`.

The HTTP boundary verifies Apple's signatures before calling the ledger.
Tests are in `tests/coverage/managed-subscriptions.test.ts`.

Copyright (c) 2026 Serhii Ziborov. See the GrantTap Commercial Source License in the repository root.
