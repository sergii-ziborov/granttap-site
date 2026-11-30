# Account password access

`routePasswordAccess` adds ordinary username/password registration, sign-in and
credential management to the existing Account Mesh. There is no reviewer-only
login or policy override. Passkeys, private sign-in tokens and independent QR
pairing keep their existing routes. Password sessions can link computers through
the same account API; delegated login-token sessions cannot manage credentials.

Credentials use independently salted PBKDF2-HMAC-SHA256 with 600,000 iterations,
NFC password normalization and constant-time hash comparison. New passwords have
15–128 Unicode code points. Logins are case-insensitive ASCII identifiers of
3–64 characters. Responses never echo a password. Native clients receive a
bearer; browsers receive only an HttpOnly, Secure, SameSite cookie. Sign-in
failures use the same response for absent users and wrong passwords, including
a dummy KDF. Persisted counters bound attempts per login and trusted proxy
address over fifteen minutes, with a capped table and indexed expiry cleanup.

The production account service uses Node crypto on Hetzner. The optional Workers
runtime must support this exact KDF cost; do not reduce the work factor to fit
an edge runtime. Production acceptance runs against the Node server and durable
SQLite, separately from the website image.

Authenticated users may add credentials to their existing account. Replacing an
existing credential requires the current password and revokes account sessions;
it returns a new session. Computer registrations and independent QR pairings are
not removed. Existing passkeys remain an alternate access method for accounts that already
have them. Adding a new passkey to a password-only account is not implemented;
a passkey can be added only to an *automatic* account (a computer's own account
with no passkey and no password, `../credential-entry`).
Password reset without
the current password is not an implemented email recovery flow.

A full session of an automatic account may add its first login and password with
`password/credential` like any full session; the account then stops being
automatic. As any credential change, that signs the account's sessions out; it
also drops the sign-in tokens, device invitations and QR sign-in requests the
account issued while it had no credential (`credentialBoundary` in `../merge`).
Counters are capped at 10,000 live rows per scope, so another scope's flood
(for example new automatic accounts) cannot use up the counters sign-in needs.
`reserveAttempts` is all or nothing: when one bucket refuses, the buckets
already counted for that attempt are given back, so an attempt refused for its
login uses up nothing of its address, and one refused for its network leaves no
address counter behind.
`password/sign-in` accepts `X-GrantTap-Current-Session`, the session
the device held before: when that is a full session of an automatic account other
than the login's, that account is merged into the login's account, the old
session ends with it, and the answer carries `"merged": true`. A failed sign-in
merges nothing. The computer's connect page signs in with a login and password
(`/api/connect/requests/:id/password`) and sets an automatic account's first
login (`/add-password`) under the same rules and per-login and per-address limits.

Tests live beside the module and use the real prepared SQLite surface. They
cover durable sessions, hashes, normalization, boundaries, quotas, cross-origin
rejection, browser/native token exposure, account deletion and credential scope.
Reference: [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).
