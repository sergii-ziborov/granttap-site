# Paid app purchase

GrantTap is a paid App Store download (owner decision 2026-12-22): one purchase for iPhone, iPad, Mac and Watch,
no subscription, no in-app purchase, no computer limit.

`POST /api/account/purchases/app-transaction` (signed-in session, `{ signedAppTransaction }`) takes the app's
StoreKit 2 `AppTransaction` JWS. `AppleReceipts.appTransaction` verifies Apple's signature chain against the
configured roots with the same `SignedDataVerifier` as signed transactions, for bundle `com.ziborov.granttap`,
app Apple ID 6809739366 and the Production environment. `AppPurchases` then records it in
`account_app_purchases` (migration 0019): one row per `appTransactionId` (or, without one, the SHA-256 of the
signed data), owned by the first account that brings it and moved with that account when it is merged. Another
account gets 403. The ledger reports it as `source: "purchase"`, a lifetime right with no `limit`, after any
active subscription. A sandbox app transaction (TestFlight, App Review) is answered `{ accepted: false }`: those
installs keep the tester and review grants.

`GET /api/account/app/requirements` is public and returns `{ minimumBuild: { ios, macos, testflight } }` from
`GRANTTAP_MINIMUM_BUILD_IOS`, `GRANTTAP_MINIMUM_BUILD_MACOS` and `GRANTTAP_MINIMUM_BUILD_TESTFLIGHT`; unset or
malformed is 0, no requirement. The app shows a full-screen "Update GrantTap" below the minimum for its channel.
The reply is not signed: the account service signs no responses, and TLS authenticates granttap.com.

Tests: `tests/coverage/app-purchases.test.ts`.
