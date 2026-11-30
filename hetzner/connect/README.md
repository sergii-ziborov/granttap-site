# Connect requests

The one-use page `granttap.com/connect#request=<id>` (`../public/connect.html`)
and its API, `routeConnectRequest` in `api.mjs`. The Worker variant is
`worker/connect-api.ts`. A row lives 15 minutes (`requests.mjs`).

- `PUT /api/connect/requests/:id`: the computer publishes its snapshot. The first
  PUT with `Authorization: Bearer <request secret>` binds the secret; later PUTs
  must carry it. A PUT that names `machineId` with that machine's token in
  `X-GrantTap-Machine` proves it; the server keeps `machineVerified` (never taken
  from the snapshot) while later snapshots name the same machine.
- `GET /api/connect/requests/:id`: the page reads the public row; the computer,
  with its secret, also reads `accountId`, `machineId` and `machineToken`. Both
  carry `accountAutomatic`: true while the snapshot's proved computer is in an
  automatic account (no passkey and no password) and the row is not decided,
  and `accountShared`: true when that account also holds a phone, other
  computers or a purchase.
- `POST .../decision` and `.../redirect`: coding-app consent and its callback.
- `POST .../passkey`, `.../password`, `.../add-passkey-options`,
  `.../add-passkey`, `.../add-password` (`passkey.mjs`, which calls
  `connectAction` in `worker/account/credential-entry`). Only from
  `https://granttap.com`, and only for a computer that sent `passkeyCapable` and
  a request secret.

A passkey or login sign-in signs the computer in to that account. When the
snapshot names a proved computer still linked to an automatic account that holds
nothing but that computer, that account is merged into the signed-in one; when
the automatic account holds more, or the computer's account has a credential,
only this computer moves (out of an account with a credential only on the
account sign-in page, purpose `account-link`; a coding-app approval refuses that
with `409`).
Either way the row keeps the computer's `machineId` and gets no `machineToken`:
the computer keeps its token and checks the move with
`GET /api/account/machine/identity`. A machine ID that was not proved is
answered as before accounts could merge (`409` for a computer of another
account). A computer the snapshot does not name is registered, and its new
`machineToken` is in the private row.

For a proved computer in an automatic account that holds nothing but that
computer, the page also offers **Create a passkey for this computer's account**
and **Set a login and password**. They add the first credential to that account;
the row is decided with the same `machineId` and the unchanged `accountId`. For a
shared automatic account (`accountShared`) the page offers neither and says to
add the passkey or login on the phone; the routes refuse them with
`409 account_has_devices`.

The Worker's Next.js page (`app/connect/ConnectView.tsx`) is the older variant
and is deliberately left as it was: it offers the passkey sign-in only. The
production page is `../public/connect.html`; the Worker's API accepts every
action above.

Every success sets the browser's session cookie and decides the row with
`decision: "passkey"`. The row (with a new computer's machine token) is written
to `GRANTTAP_CONNECT_STORE` so a restart keeps open requests.

The page is shared only with the person at the computer: whoever holds it can
sign the computer in to their own account.

Tests: `tests/hetzner-connect.test.mjs` (the page), `tests/hetzner-passkey.test.mjs`
(the live service, with real P-256 passkeys), and the Worker's
`tests/coverage/connect-*.test.ts`.

Copyright (c) 2026 Serhii Ziborov. See the GrantTap Commercial Source License in the repository root.
