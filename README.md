# GrantTap

> **All your coding agents. One live control center.**

GrantTap brings local coding work into one clear view across Mac, iPhone, iPad,
and Apple Watch. See what needs your attention, decide from the right device,
and return to the same Task without losing its history when an agent session or
computer changes.

[Explore the product](https://granttap.com) · [GrantTap for iPhone](https://granttap.com/iphone) · [See GrantTap for Mac](https://granttap.com/mac) · [Read the journal](https://granttap.com/blog) ·
[See availability](https://granttap.com/#availability) · [Get help](https://granttap.com/support)

## See. Decide. Continue.

- **See the work.** Now brings urgent decisions, active Tasks, and recent progress
  together. Open a Task for its conversation, computer, agent, and latest useful
  activity.
- **Decide with context.** Answer a question, review an approval, or retry a
  failed delivery on iPhone or Apple Watch. The decision stays attached to the
  Task and its execution.
- **Continue where it belongs.** Follow the same Task across supported local
  Claude Code, Codex, Cursor, Grok Build, and Google Antigravity CLI sessions where their installed
  integrations expose the needed behavior.
- **Set the rules once.** Mesh Governance lets you allow, ask, or deny skills,
  MCP servers, and shell access for a Mesh. Linked computers report whether
  they applied those rules.

## Google Antigravity CLI

GrantTap Beta starts and continues local text tasks through the installed `agy` CLI. Use a Google sign-in on that computer and a GrantTap runtime and app that advertise the provider. See the [Antigravity integration](https://granttap.com/agents/antigravity) for scope and setup.

## Grok Build

See local Grok conversations, their workspace, computer, and reported model in
the same Task catalog as your other agents. Read visible requests and answers,
then send a follow-up to the same native session through the installed Grok CLI.
The execution computer must be available and already signed in to Grok.

GrantTap excludes hidden reasoning and synthetic system context from the
conversation. Grok model access and charges stay with your Grok account. Remote
capability enforcement and scoped agent-authored Mesh events are not claimed for
this integration. [Read the Grok Build guide](https://granttap.com/agents/grok-build).
[Grok Bot](https://granttap.com/grok-bot) is a separate scoped Mesh participant.

## The real app

| Now on iPhone | Task conversation | Usage |
| --- | --- | --- |
| ![GrantTap Now, with urgent and active work](public/product/iphone-command-center.png) | ![GrantTap Task conversation and composer](public/product/iphone-chat.png) | ![GrantTap Usage screen](public/product/iphone-mcp-usage.png) |

| Now on Mac | Task conversation on Mac |
| --- | --- |
| ![GrantTap Now on Mac](public/product/mac-now.png) | ![GrantTap Task conversation on Mac](public/product/mac-task.png) |

These are captures of the GrantTap app using deterministic sample work; no
private task, repository, pairing key, or customer data appears in them. The
[product page](https://granttap.com) also shows Mesh and Apple Watch screens;
the [Mac page](https://granttap.com/mac) shows five SwiftUI captures.

## Sign-in tokens and links

Alongside passkeys and QR pairing, the native app can sign in to a GrantTap
account with a token or private link. In **Devices → Sign-in tokens**, a signed-in
account can generate a named token with an expiry (15 minutes to 30 days) and
1–100 uses, then copy it or share its login link. The secret is shown once.
Revoking a token also ends the account sessions created with it. Existing QR
pairings are independent. Token sessions cannot generate further credentials;
sign in with a passkey to manage tokens or link a new computer. Provider sign-in
remains separate. [Open a sign-in link](https://granttap.com/sign-in).

## Account Mesh and Project Mesh

The first QR scan creates or joins an Account Mesh. Scanning a computer's
pairing QR with GrantTap signs the computer in to the phone's account, or the
phone in to the computer's; when neither has one, both share an *automatic*
account with no passkey or password. A passkey or login is optional and can
come later. Entered on the phone, it merges the phone's automatic account, with
its computers and subscription, into the account it belongs to, or is added to
the automatic account when that account is new. Entered on a computer, it
brings the automatic account along, or is added to it, only while that account
holds nothing but this computer; otherwise only this computer moves, and the
passkey or login is added on the phone. Its **Devices** view lists computers by their user-assigned names; one
account can contain many computers and Project Meshes. Each computer running
GrantTap MCP contributes its own encrypted connection and Task catalog; the
phone combines those catalogs without changing the computer route of any Task.
A registered computer may be online in the account before its secure chat link
is ready on the phone. Project Meshes remain separate project scopes.

A scan never hands over more than it should. A phone that joins an account
with a passkey or login by scanning one computer's QR is signed in with limited
rights: it cannot reach the account's other computers, sign devices out or read
the web key until it signs in with that passkey or login; the same holds for a
phone that scans the computer of an automatic account that already has other
devices or a subscription. A computer's automatic account that also holds
other devices or a subscription stays where it is when a signed-in phone scans
it, and only the scanned computer moves; a phone whose automatic account
holds computers or a subscription does not join an account with a passkey or
login by a scan: it signs in with that passkey or login to bring them along.

On GrantTap's relay the QR is also the sign-in; with your own relay it pairs
without an account. QR sign-in needs GrantTap MCP 0.8.216 or newer on the
computer and, on the phone, GrantTap 1.0.9 or newer (1.0.10 has been on the App Store
since 1 December 2026). The Mac app needs the separately installed local helper to
show agent work; installing the app alone still lets you join the Account Mesh.

## One Project Mesh for connected work

A Mesh brings a project's repositories, people, computers, and access rules
into one scope. A **Task** holds one goal and its visible history. An
**Execution** is one agent session doing part of that work. That separation
makes a handoff understandable: the Task continues while the provider or
computer may change.

Mesh also keeps dependencies, resource claims, questions, and bounded handoff
records close to the Task. It shares compact state, not private hidden
reasoning. [See how Mesh works](https://granttap.com/project-mesh).

Sharing remains explicit. A device receives access to the Mesh spaces selected
for it, with a role and rules. Company accounts were retired in GrantTap 1.0.8; a
device given one earlier keeps that account's repository check. A Mesh invitation
does not change Git provider permissions.

## Install

```bash
# Codex plugin
codex plugin marketplace add sergii-ziborov/granttap-mcp
codex plugin add granttap@granttap

# Claude Code plugin
claude plugin marketplace add sergii-ziborov/granttap-mcp
claude plugin install granttap@granttap

# Background helper and provider hooks
npm install -g granttap-mcp
granttap setup
```

## Connect your devices

1. Install the local helper and run `granttap setup`.
2. Scan the QR it shows, or the one behind **Add a phone** in the MCP connection
   card, with GrantTap on the phone (**Devices → Add a device (Scan QR)**). The
   scan pairs the phone and, from GrantTap 1.0.9 with MCP 0.8.216 or newer,
   signs both devices in to one account.
3. Optionally add a passkey or login: **Add a passkey or login** on the card,
   `granttap sign-in` on the computer, or **Devices** in the app. On
   granttap.com/connect the computer's one-use page also takes an existing
   account's login and password. Then open Now to see active work and
   decisions.

Managed hosting requires a GrantTap account with a verified subscription in every
build, TestFlight included, where Apple does not charge for it; every plan starts
with Apple's 7-day free trial for new subscribers. An automatic account has no
subscription of its own: buy one on the phone, or scan the QR with a phone whose
account has one. QR pairing alone does not grant managed service rights. Local control and an own relay use the separate Mac Local license.
Passkey sign-in can also approve a coding-app connection on a Mac with the local
bridge. Joining the Account Mesh and approving a coding app are different
steps. [Connection
help](https://granttap.com/support) walks through both.

## Explore GrantTap

- [Journal](https://granttap.com/blog) — sixty-four sourced, illustrated stories
  in English and Russian. A story shows a real GrantTap interface capture when one
  shows its feature, and explains where a product claim can be verified.
- [Agent security briefings](https://granttap.com/blog/microsoft-agent-365-mcp-tool-governance-september-2026) — original analysis of
  recent Microsoft, AWS, and Anthropic announcements, with the exact local
  boundary GrantTap covers and links to the primary reports.
- [Mesh](https://granttap.com/project-mesh) — how connected work keeps one Task
  identity across supported executions.
- [GrantTap for Mac](https://granttap.com/mac) — Mac screens, local helper
  connection, passkey and QR paths, and release availability.
- [Security](https://granttap.com/security) — what stays local and what the
  encrypted relay can see.
- [Pricing and availability](https://granttap.com/pricing) — current Personal
  tiers and the status of the Mac release.

GrantTap for iPhone and iPad is a free download on the
[App Store](https://apps.apple.com/app/id6809739366) (since 13 November 2026;
the current version, 1.0.10, since 1 December; 1.0.11 is in App Review); Watch is a companion through
iPhone. GrantTap for Mac is a free download on the Mac App Store (since 24 November 2026; the current version,
1.0.10, since 2 December). US prices are Personal $4.99/month for 2 publishing
computers, Personal Plus $7.99 for 5, and Fleet $13.99 for 15, sold through
Apple in the iPhone and iPad app. Mac Local is $39.99 once for local control and your own
relay, bought in the Mac app. An active Personal plan covers the managed Mac
client without a second purchase. StoreKit provides actual local prices,
eligibility and availability.

## Source and license

This repository contains the public website source under the [GrantTap
Commercial Source License](LICENSE). Production deployment and redistribution
under that license require a commercial grant. Earlier MIT releases keep their
original permissions. The [MCP runtime](https://github.com/sergii-ziborov/granttap-mcp)
uses its commercial source license from 0.8.76 onward; copies through 0.8.75
retain Apache-2.0. The [ciphertext relay](https://github.com/sergii-ziborov/granttap-relay)
has its own commercial source license. The separate Engine retains its
commercial first-party terms. [Full website dependency notices](public/licenses/dependency-notices.txt)
retain upstream licenses, including bundled notices and the Vinext/Vite
server dependency and peer graph even where npm labels it as development tooling. The same current Help,
pricing and legal text is exported offline into About on Apple clients from
`app/ProductInformation`; see that module’s README.

<details>
<summary>Development and deployment notes</summary>

Node.js 22.13 or newer is required.

```bash
npm install
npm run typecheck
npm test
npm run lint
```

Live granttap.com uses the Hetzner compose stack. The website runs as `site`;
`/connect`, `/api/connect`, and `/api/account` use `web` and retain the
persistent `account_data` volume. `wrangler.production.jsonc` is legacy
Cloudflare configuration and is not the live deployment target. Site-only copy
changes rebuild only the `site` service. Production runs that image using
`hetzner/site-production.compose.yaml` under the separate
`granttap-site-production` project, with 768 MiB memory, half a CPU and
96 processes. Set `GRANTTAP_SITE_RELEASE_IMAGE` to the verified image tag;
the account service keeps its own compose project and persistent volume.

Product captures under `public/product/` use deterministic sample data, never
private pairing material or customer Tasks. The iPhone, iPad and Watch screens were recaptured from native build179 on
2026-10-12. Mac captures were refreshed from signed native build181 on
2026-10-13 in English and Russian. Older graph and code-tower captures
are explicitly marked as fixtures and do not claim a live repository scan.
Generated editorial images in `public/visuals/` and the journal are captioned
as illustrations rather than product captures.

The architecture details and chat Files/Agents captures were refreshed from
native build181 on 2026-10-13 with deterministic test data. The chat exposes
Modified diffs, the Task checkout tree, retained file previews and nested
agent conversations above the composer.

The Mac client source and its end-user license are in the
[GrantTap Apple repository](https://github.com/sergii-ziborov/granttap).

</details>

### October 10 engineering stories

The bilingual journal includes three research based guides, each over 1,500 body
words per language, with original diagrams, an infographic and a labelled
GrantTap interface capture:

- [Cortex inside GrantTap](https://granttap.com/blog/cortex-loom-inside-granttap-token-economy)
- [Project Mesh and reusable work](https://granttap.com/blog/project-mesh-memory-handoff-less-duplicate-work)
- [Native governance enforcement](https://granttap.com/blog/granttap-governance-native-enforcement-research)

Figures describe their specific experiment and use compiler estimates where
stated. They do not claim a universal provider billing reduction. Editorial
illustrations are regenerated by `node scripts/blog/research-illustrations.mjs`.
It renders 16:9 diagrams whose connectors end at node edges beneath the nodes and
whose captions and dates stay inside a safe area; it refuses a layout that breaks
either rule. The October 16 guides on [moving a Task](https://granttap.com/blog/move-a-task-without-losing-work)
and [messages that wait for the computer](https://granttap.com/blog/messages-that-wait-for-the-computer)
use the same generator.

### Personal service verification

New Personal purchases include the GrantTap account UUID as Apple appAccountToken.
The account authority independently verifies production Apple signatures before
admitting stable computer identities, with atomic2/5/10/15-seat limits and signed
short-lived relay leases. Phone controllers and native agent sessions are not
computer seats. Refund, expiry, grace and older receipt replay are handled without
erasing local history. Beta grants and own-relay use remain separate.

The server configuration is described in [the admission module](worker/account/subscriptions/README.md).
Commercial relay mode must be enabled and verified before claiming paid
server enforcement. iPhone and iPad are on the App Store (version 1.0.10); the
Mac app is on the Mac App Store (version 1.0.10).

### Browser control (Beta)

The [browser client](https://granttap.com/control) uses the same GrantTap account
passkey and requires a verified subscription. Pair
each computer explicitly. The browser saves encryption keys in its own storage;
website code running in that origin can access them, so it offers weaker key
isolation than the native app's protected storage. Pair only a browser you trust.

A browser can also sign in at [granttap.com/account](https://granttap.com/account)
by showing a QR that GrantTap on a signed-in iPhone scans and approves; the
phone shows which browser asked. Without more, that browser sees computers and
devices but not chats. If the owner also ticks "Give my GrantTap account the
key to read my chats", the account keeps that key so any of its browsers can
decrypt chats in the page; if granttap.com were compromised, those chats could
be read. The key can be removed on the account page or in the app, and the
account page lists and signs out every device.

Every page's header has **Sign in**, which opens that account page: passkey,
scan with iPhone (QR), or login and password. Signed in, the page starts with
**Chats in the browser**: **Open chats** when the account holds the key, or,
after the same risk text, **Get the key from my iPhone**.

Now, Task history, approvals, questions, message delivery, queues, Mesh, Health,
new Tasks and usage are implemented. Transfer, commit preparation, file browsing
and report export remain available in the native app. Browser access uses the
existing Apple entitlement; independent web checkout is not enabled.

### Production Node maintenance

The static-site image pins Node.js 22.23.3 in both build and runtime stages.
Rebuild and verify the candidate image when updating this version; changing an
npm dependency cannot patch the Node binary or its built-in HTTP client.
The deployed site bundles its server and includes only the production
dependencies traced into Vinext's standalone output, not development dependencies.
Scan the exact deployed revision and retain prior release reports as history.

## Current documentation snapshot — 5 November 2026

The [complete Russian guide](https://granttap.com/guide) has 48 chapters and 34
provenance-labelled native screenshots. Current instructions cover Devices,
provider sign-in/update/restart, cache, Files/Agents, existing Codex automations,
searchable workspaces, request recovery and the supported provider boundaries.
Support in both languages and provider pages point to that reference.

The documentation basis is native build 289 (version 1.0.1 for iPhone and iPad,
on the App Store since 15 November) and public granttap-mcp 0.8.177 (npm,
14 November). Version 1.0 (build 273) was published on 13 November. Version
1.0.1 for Mac (build 291) was submitted to App Review on 15 November and remains
a TestFlight build by invitation until Apple publishes it.
`app/ProductOffer` holds the App Store state: `releaseAvailability.ios` is `live`
(version 1.0.2, published 18 November) with `appStoreListingURL`, so every iPhone
install action, the home hero, What's new and availability card, and `/iphone`
use the App Store link and Safari's Smart App Banner. `releaseAvailability.mac`
stays `review` until Apple publishes the Mac app. Original dates
of historical release notes, legal policies, news and screenshots are preserved.

The journal now has 47 published bilingual articles on November 5, with three
existing November 6–8 stories still gated by their publication dates. New practical
workshops fill October 14, 15 and 17–19: time zones, long builds, environment
configuration, database migrations and API compatibility. Each has at least
2,500 body words per language and three new conceptual ImageGen illustrations.
These are original workshops prepared on November 5, not earlier-day news.
See [editorial provenance](docs/editorial/practical2026-five) for the source links,
archive metadata and the fifteen original prompts and asset paths.

### November 14–16 stories

Three bilingual stories accompany the App Store release: [GrantTap for iPhone
and iPad is on the App Store](https://granttap.com/blog/granttap-iphone-ipad-app-store-launch),
[When a coding agent hits its subscription limit](https://granttap.com/blog/granttap-subscription-limits-auto-continue)
and [Mesh: one project across repositories and computers](https://granttap.com/blog/granttap-mesh-repositories-computers).
Each has at least 2,000 body words per language and three Grok-generated
illustrations; see [their editorial record](docs/editorial/november2026-launch).

### November 18 story

[GrantTap 1.0.2 is on the App Store: what’s new on your phone and your computer](https://granttap.com/blog/granttap-1-0-2-app-store-whats-new)
covers 1.0.2, GrantTap MCP 0.8.188–0.8.195 and the next iPhone update, which it
describes as arriving after Apple approves it. It has at least 2,000 body words
per language and three diagrams from `scripts/blog/research-illustrations.mjs`;
see [its editorial record](docs/editorial/november2026-release).

### November 22–30 stories

Five bilingual stories published on November 30, 2026, dated every second day
back from that day: [GrantTap 1.0.8: approve and steer coding agents from your
phone](https://granttap.com/blog/granttap-1-0-8-phone-control-coding-agents),
[permission modes](https://granttap.com/blog/coding-agent-permission-modes-per-chat),
[context compaction](https://granttap.com/blog/coding-agent-context-compaction-long-chats),
[token spend and limits](https://granttap.com/blog/coding-agent-token-spend-usage-limits)
and [code maps](https://granttap.com/blog/code-maps-static-analysis-for-coding-agents).
Each has more than 2,500 body characters and 1,000 body words per language and
three illustrations from Codex's built-in image generation. They were written
while 1.0.9 was in App Review; dated update notes in the 1.0.8 and permission-mode
stories record that 1.0.9, with computer QR sign-in, reached the App Store the same
day, while video sending is still described as in testing. See
[their editorial record](docs/editorial/november2026-ai).

### November 23–December 1 stories

Five bilingual stories published on December 2, 2026, in the free slots between
the November stories: [send a video to your coding agent from
iPhone](https://granttap.com/blog/granttap-send-video-to-coding-agent-iphone) and
[the chat key for reading agent chats in a
browser](https://granttap.com/blog/granttap-chat-key-browser-end-to-end-encryption),
two GrantTap features of 1.0.10, then [AGENTS.md and CLAUDE.md project
instructions](https://granttap.com/blog/agents-md-claude-md-project-instructions),
[hooks as guardrails on every tool call](https://granttap.com/blog/coding-agent-hooks-guardrails)
and [showing a coding agent the bug](https://granttap.com/blog/show-coding-agent-the-bug-reproduction).
Each has at least 2,500 body words per language, seven or more sections, links to
guide chapters, sibling stories and product pages, and three illustrations from
Codex's built-in image generation. GrantTap facts are as of December 2: 1.0.10 on
the App Store for iPhone, iPad and Mac, 1.0.11 in App Review, GrantTap MCP 0.8.230.
See [their editorial record](docs/editorial/december2026-five).

## Website appearance and discovery

The public site shares Auto, Light and Dark across product pages, the guide and
journal. The preference follows system changes in Auto, survives reloads when
storage is available and synchronizes open tabs. English and Russian public
pages use their own URLs and reciprocal language links. The Russian guide and
English-only capability pages advertise only their actual language.

The journal has 55 prepared bilingual stories, 52 published as of November 5,
2026. Retrospective archive slots keep a separate actual publication date in
visible text, RSS and structured data. The five latest workshops cover MCP,
skills and hooks; sleeping-computer delivery; macOS file access; workspace and
artifact identity; and website appearance. Every workshop has at least 2500
main-body words per language and three distinct editorial illustrations.

Production runs the Node standalone build plus the bundled Hetzner entry point
at `/app/.runtime/site-start.mjs`. The image command and the installed Hostwatch
deployment profile use that same absolute path; verify the configured command
with `/account` before replacing the serving container.
`npm test` verifies an isolated package with only production dependencies,
localized metadata in head, canonical/HTTPS redirects, security headers, real
asset bytes, Brotli responses and guide links. `npm run test:coverage`,
`npm run typecheck` and `npm run lint` are the other release checks. Browser QA
scripts check appearance, article layouts and original image hashes.
