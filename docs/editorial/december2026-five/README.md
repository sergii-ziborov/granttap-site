# GrantTap Journal: November 23–December 1, 2026

Prepared and published on **December 2, 2026**, in the free slots between the
November stories (November 23, 25, 27 and 29 and December 1); each page shows
the actual publication date beside its slot. GrantTap facts follow the product on
December 2: GrantTap 1.0.10 for iPhone and iPad on the App Store since December 1,
GrantTap 1.0.10 for Mac on the Mac App Store since December 2, 1.0.11 in App
Review since December 2 (described only as in review), and granttap-mcp 0.8.230 on
npm. Features in TestFlight testing are not described. Other products (Claude
Code, Codex, Cursor, Grok Build) are described only as their own documentation
says, cited in each story's sources; no news, figures, quotes or studies are
invented.

Two stories take apart one GrantTap feature each, from the app and helper code:
sending a video to the agent and the chat key that lets a browser read chats.
Three are practical agent guides that link back to GrantTap where it really fits.

Every article has English and Russian versions with at least 2,500 body words each
(opening and section paragraphs joined and split on whitespace, as
`app/blog/longform/wordCount.ts` counts them; headings, captions, the practice
box, sources and the closing note are excluded), at least seven sections, links
to GrantTap guide chapters, to sibling and earlier journal stories and to product
pages, and three original illustrations. The counts are recorded in
[calendar-validation.json](calendar-validation.json) and checked by
`app/blog/tests/december-five.test.tsx`.

| Date | Article | EN words | RU words |
| --- | --- | ---: | ---: |
| December 1 | [Send a video to your coding agent from iPhone](https://granttap.com/blog/granttap-send-video-to-coding-agent-iphone) | 3429 | 2958 |
| November 29 | [The chat key: read agent chats in a browser](https://granttap.com/blog/granttap-chat-key-browser-end-to-end-encryption) | 3808 | 3287 |
| November 27 | [AGENTS.md and CLAUDE.md: project instructions that work](https://granttap.com/blog/agents-md-claude-md-project-instructions) | 3818 | 3411 |
| November 25 | [Hooks for coding agents: guardrails on every tool call](https://granttap.com/blog/coding-agent-hooks-guardrails) | 4184 | 3720 |
| November 23 | [Show a coding agent the bug: logs, screenshots, recordings](https://granttap.com/blog/show-coding-agent-the-bug-reproduction) | 4017 | 3383 |

## Linking

Each story links its December siblings, earlier journal stories on the same
subject, the guide chapters it relies on and the matching product pages, with
descriptive anchors and the same targets in both languages. `app/blog/related.ts`
gives each new story three related stories, and points the permission-modes,
compaction, execution-boundary and 1.0.8 stories at the new ones.

## Images

The fifteen WebP images in [public/blog/december2026-five](../../../public/blog/december2026-five)
were generated with the Codex CLI's built-in image generation tool, run headless
(`codex exec`) with one prompt per image, and converted with `cwebp` to 1280×720.
[image-prompts.json](image-prompts.json) records each prompt, the shared style,
the command, and SHA-256 hashes of the original and the published file. They are
conceptual illustrations, captioned as such in both languages; they are not
product screenshots or measurements, and contain no text, logos or people.
