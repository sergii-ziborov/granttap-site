# GrantTap user guide

Public entry: https://granttap.com/guide (Russian). Updated 24 November 2026.

57 chapters cover setup, Tasks/Executions, delivery and recovery, native questions
and Needs You swipes, quotes and forwarding, the live map, chat trees and earlier runs,
context compaction, Changes with worktrees, Files/Agents, GrantTap and Codex
automations, searchable workspaces and handoff, Mesh/Knowledge/Engine/Graph/Health,
governance, devices, provider sign-in/updates, cache, browser control, privacy,
recovery, and the subscription with Apple's free week. The coverage chapter records limits.

The guide uses the site's SiteHeader/SiteFooter and graphite/orange visual system,
with a local light theme, mobile navigation, per-chapter contents, full-text search,
keyboard access, screenshot enlargement and a downloadable practice project.
Authored Markdown supports explicit anchors, tables, callouts, code, captures and
three interactive diagrams. It never executes authored HTML.

59 real screenshot files have SHA-256, build, date, locale and scenario in
GuideContent/screenshots.json. 26 are build 316 Russian Simulator captures (iPhone 17 Pro,
iOS 26.5, demo/UI fixtures, 24 November 2026): 5 replace outdated Now, Tasks, Usage,
Chat and Automations entries under the same ids, 21 are new. Build 230, 231, 250, 253 and
Mac 181 captures of unchanged screens retain their actual provenance; they are never
relabelled as new. Replaced originals stay in public/guide/screens: earlier proof records and
outside links may still point to them. Device versions, codes and measurements in
fixtures are examples. Separate ImageGen art is labelled as art.
Do not replace a product screenshot with an AI-drawn imitation.

Behavior source basis: native 5f3e1760 (build 316, version 1.0.5, on the App Store since November 24)
plus the claude/quote-jump commits up to 0f04aaaa (quote jump, redesigned About with the lot-map credit;
released in iPhone 1.0.7 and Mac 1.0.6), MCP 58667cc (0.8.203 on npm),
the What's New texts of 1.0.2–1.0.5, and the website revision containing this file. Captures do not establish live
provider authentication, successful user-project transfer or physical-device QA.
Release status checked on 2 December 2026: iPhone and iPad 1.0.10 (build 339) on the App Store since
December 1 (App Store Connect: Ready for Sale), after 1.0.9 (build 337) on November 30, with 1.0.11 (build 345)
in App Review since December 2; Mac 1.0.10 (build 341) on the Mac App Store since December 2; MCP 0.8.230 on npm. Apart from the quote jump and About, features added after
1.0.5 have no chapters or captures yet; limits.md lists the MCP versions they need.
Native bundled Learn content is exported with `npm run guide:export -- --apple-root /path/to/apple`. This snapshot documents current CLI queue behavior without promising mid-turn steering. License and purchase instructions link to the canonical full legal documents.

## Maintain

- Add authored chapters to GuideContent/catalog.ts and GuideContent/index.ts.
- Preserve explicit anchors and cross-links. Add captures to screenshots.json
  with hashes of the unchanged original bytes and truthful fixture captions.
- `npm run build` generates public/guide/search-index.json. It is ignored in Git,
  included in production assets, and fetched only after the search is opened.
- `npx vitest run app/guide` checks content, source-image integrity, search,
  route rendering, keyboard navigation, theme sync and the screenshot dialog.
- `npm test` builds and exercises every production chapter, anchors, canonical
  URLs, 404 handling, the generated search index and the practice archive.
- `node scripts/qa/guide-browser.mjs URL OUTPUT_DIR` checks a running production
  build at 1440×1000 and 390×844 and captures visual evidence. Requires Chrome;
  CHROME_PATH can select another local Chromium executable.

See docs/guide/2026-11-24 for this release's source and capture evidence and
docs/guide/2026-11-04 for the earlier one.
