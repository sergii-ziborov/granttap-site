# Security policy

## Reporting a vulnerability

For a vulnerability in the website, use GitHub's private
[security advisory form](https://github.com/sergii-ziborov/granttap-site/security/advisories/new).
For an urgent coordination issue, contact `sergii.ziborov@gmail.com`.

Do not open a public issue containing credentials, pairing tokens, room
identifiers, private payloads, or an exploit against the production site.
Include the affected URL or commit, impact, browser/runtime, and a minimal
reproduction using synthetic data.

## Scope

The website contains no GrantTap device keys and should never receive pairing
secrets, with one opt-in exception: if the owner ticks "Give my GrantTap account
the key to read my chats" on the iPhone, the account service stores controller
identities minted by the owner's computers so the owner's browsers can decrypt
chats in the page. They are encrypted at rest, never used by the server to
decrypt anything, refused for relay admission once removed, and the phone warns
before they are shared. A compromise of granttap.com exposes chats of accounts
that opted in; treat any route that returns or stores that key
(`/api/account/web-key`, `/api/account/qr-sign-in/`) as in scope.

Browser sign-in by phone QR is in scope too: report a way to approve, redeem
or replay a request without the phone owner's explicit approval, or to read
the sealed key without the browser's ephemeral key.

Account creation and hand-offs are in scope as well. Report a way to:

- create automatic accounts past the rate limits or from a browser
  (`/api/account/machines/automatic`);
- redeem a computer's pairing grant twice, after it expired, or without the
  sealed QR payload (`/api/account/machine/pairing-grants`,
  `/api/account/pairing-grants/redeem`);
- merge or move an account that has a passkey or login, receive another
  person's computers or purchases by scanning one computer's QR, or bring your
  own computers or purchases into another person's account by a scan;
- with one computer's machine token or connect page, carry its automatic
  account's other computers, phones or purchases into another account, or give
  that account a first passkey or login while it holds anything besides that
  computer;
- get more than read access from a session that never presented the account's
  credential (a phone that joined by a computer's QR, or a session an automatic
  account carried into an account with a credential): reaching another
  computer, signing devices out, deleting the account or reading the web key;
- turn a machine token into a full account session, or sign a computer in with
  `/api/account/machine/sign-in` without a full session of the target account;
- merge, move or add a credential to an account through
  `/api/connect/requests/:id/*` (`password`, `add-passkey-options`,
  `add-passkey`, `add-password`, `passkey`) without the computer's own
  one-use page and machine token.

Product vulnerabilities in the MCP bridge or relay should be reported
to the matching repository's private advisory form.
