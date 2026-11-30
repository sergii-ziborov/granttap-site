# Account passkeys

`api.ts` is the public HTTP entry point for passkey account registration, sign-in,
session lookup, sign-out, account deletion, and linked computer management. `auth.ts` verifies WebAuthn
ceremonies for `granttap.com`; `d1-store.ts` persists public credential data,
single-use challenges, and hashes of session tokens through a prepared SQLite
interface. The live Hetzner connect service uses `sqlite.ts` with a durable
database volume; the optional Cloudflare Worker uses D1.

`machines.ts` stores computer links (from a passkey or login sign-in, or the
automatic account a computer creates for its first QR) with hashed machine
bearer tokens.
`machine-api.ts` lets the account list or revoke those links, opens a five-minute
recovery request bound to one computer and an ephemeral phone public key, and
delivers one opaque sealed offer from that computer. Claims consume offers
atomically. Revocation and account deletion invalidate pending requests.
Registration returns the machine bearer once to a native client; it is never
returned by the browser list. There is no fixed active-computer cap. At most
three recovery requests may be pending for one computer.

The account database contains no plaintext pairing key, Mesh key, prompt,
command, transcript, or provider credential. Only if the owner opts in on the
iPhone does it hold a chat key for the account's browsers, encrypted at rest
(`web-key/`). It temporarily stores an opaque
encrypted pairing offer. Account authentication authorizes a recovery request,
so the service is part of the recovery trust boundary. On GrantTap's relay the
QR pairing also carries a one-time account grant redeemed here (`automatic/`);
the pairing keys themselves never reach the account service. The computer poller, encrypted
offer producer, and iPhone recovery UI are now present in the companion MCP and
Apple app. Native passkey and encrypted offer delivery still require a live Mac
service and a signed app with the `webcredentials:granttap.com` entitlement.

`device-invites.ts` issues a five-minute, single-use account QR to an already
authenticated controller. The database stores only a hash of its random code;
redemption consumes it atomically and creates a separate session for the new
device. At most five codes can be outstanding per account. Deleting the account
invalidates all codes. The QR grants the whole account, so a computer-only QR
and a role-limited Project Mesh invite remain separate choices in the app.

`automatic/` lets a computer that is not signed in create an *automatic*
account for itself (no passkey, no password) and seal a one-use, fifteen-minute
account grant into its pairing QR. The phone that opens the QR redeems the grant
here: with no session it signs in to the computer's account (a full session
while that account is automatic and holds nothing but that computer, a
delegated one otherwise);
with a full session, the automatic account of the two joins the other one, and
two different credentialed accounts are refused with nothing changed. A
computer's automatic account that holds more than that computer stays where it
is and only the scanned computer moves; a phone's automatic account that holds
more than that phone (its computers, a purchase) never joins an account with a
credential by a scan (`409 sign_in_to_merge`): the phone signs in with that
account's passkey or login to bring it along. `GET machine/identity` and
`GET machine/requests` now carry `accountId` and `automatic`, so a computer
follows such a move. Unused automatic accounts are deleted after 30 days.
`merge/` folds an automatic account into another one in one transaction
(machines, sessions, seats, receipts and every other account-owned table; the
old ID stays as an alias for Apple receipts) and moves a single computer
between accounts. A credentialed account is never merged away.

A session that never presented the account's passkey or password is delegated:
one a phone gets by scanning a computer's QR of an account with a credential,
or of an automatic account that already holds more than that computer (sign-in
`pairing`), and every session an automatic account carries into such
an account or holds when it gets its first credential (`merge/`
`credentialBoundary`). Besides what every delegated session cannot do (manage
credentials, issue invites or sign-in tokens, approve browser QR sign-ins), it
cannot open recovery requests to the account's computers, sign devices out,
remove or turn off computers, delete the account, or read, store or remove the
web key (`auth.ts` `isLimitedSession`). App Review's sign-in token and a browser
the account's phone approved by QR keep what they could do before.

`credential-entry/` handles a passkey, a login and password, or a full session
entered on a device that is already in an account. `POST machine/sign-in` signs
a computer in to the account of a full session it holds (`same`, `merged` or
`moved`): its automatic account is merged only while it holds nothing but that
computer, and otherwise the computer moves alone, so one computer's token never
carries the owner's phone, other computers or subscription. `authentication/verify`
and `password/sign-in` accept `X-GrantTap-Current-Session` and merge the device's
automatic account, with everything in it, into the one signed in to
(`"merged": true`). `registration/options` with a full session
of an automatic account adds the passkey to that account instead of creating
one. `GET me` and `GET summary` carry `automatic`. The computer's connect page
(`/api/connect/requests/:id/passkey`, `/password`, `/add-passkey-options`,
`/add-passkey`, `/add-password`) merges or moves the computer by the same rule,
or gives its automatic account a first passkey or login while that account holds
nothing but the computer (`409 account_has_devices` otherwise), but only for a
machine ID the computer proved with its machine token (`X-GrantTap-Machine`)
when it published the request; any other request signs in as before accounts
could merge.

`qr-sign-in/` signs a browser in when an already signed-in phone scans its QR
and approves; the phone may also hand the account a chat key (`web-key/`), which
then lets any of the account's browsers read chats in the page. `devices/` lists
and signs out every session and computer link for the phone and the web.

`GET /api/account/beta-relay` returns `{ expiresAt, exempt }`: the expiry of an
operator-issued relay tester grant for the authenticated account, or of the App
Review account's access (`exempt: true`, listed in `GRANTTAP_REVIEW_ACCOUNTS`),
or `null`. A grant never creates a subscription and cannot be self-issued through
HTTP; TestFlight app transactions no longer create one. The Hetzner SQLite grant
is revoked by setting `revoked_at` or expires at `expires_at`; the Apple client
rechecks it while using managed transport. The account session identifies the
owner, so a client-provided account ID cannot select another grant.

Apple's `webcredentials` association file at
`/.well-known/apple-app-site-association` is served in production by the website
process (`hetzner/app-site-association`) and by the optional Worker, both from
`worker/site-policy/apple-app-site-association.json`. The corresponding native app needs
the `webcredentials:granttap.com` entitlement and a matching provisioning
profile before it can use this relying party.

The Hetzner server exposes `/api/account/` and accepts a fresh account passkey
assertion, or a login and password, on the computer's connect page
(`/api/connect/requests/:id/...`, see `credential-entry/` and `hetzner/connect`).
On GrantTap's relay the QR pairing also carries a one-time account grant
redeemed here (`automatic/`); the pairing keys themselves never reach the
account service. `hetzner/nginx.conf` routes account APIs to port 3210; the
`account_data` compose volume holds credential records across deploys. The
MCP OAuth token remains local to the computer and is not a machine recovery
grant.

Run `npm run test:coverage`, `npm run typecheck`, `npm run lint`, and `npm test`
before changing the account boundary. The test suite includes real P-256
registration and assertion signatures, origin and user-verification rejection,
one-use challenges, and counter replay.
