# Browser control center

`index.tsx` mounts the account gate and the existing Now, Tasks, Mesh, Usage and
Computers journeys. Browser encryption storage requires informed consent.
The selected computer must have an authorized browser connection; account order
alone never selects an unpaired route. Navigation does not await a machine scan.

`gate.tsx` is the access gate and the no-key notice, in English and Russian
(the site's saved language or `?lang=`). Signed out, it names the account's ways
in and links to `/account?returnTo=control`, which comes straight back. Without a
key for any computer, the workspace says why chats are unreadable and links to
**Get the key from my iPhone** on the account page (`/account#chats`) above the
per-computer connection list. The rest of the workspace is English.

`panels.tsx` presents computer connection state, storage risks and reported usage.
Usage windows are deduplicated by provider and limit identity; the latest
observation wins. Missing provider limits remain unknown.

Public entry: `index.tsx`. Local tests exercise account gates, navigation,
four-provider approvals, bounded conversations, connection consent and routing.
