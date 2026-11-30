export const body = String.raw`
A coding agent rarely needs you for long, but it needs you at the wrong moments. It stops to ask whether it may run a command, which of two approaches you prefer, or whether a result is good enough to build on. At the desk that pause costs seconds. Away from it, the same pause can hold an afternoon of work. GrantTap exists for those moments: it puts the agent's questions and requests on your iPhone or iPad and carries your answer back to the computer that asked.

This story describes GrantTap as it stands on November 30, 2026, and nothing beyond that. Each feature is named with the version that brings it, because the phone app and the computer helper update separately. Where something is still being tested, the story says so plainly instead of calling it available.

## Where GrantTap stands on November 30

GrantTap for iPhone and iPad is a free download on the App Store. Version 1.0.8 was published on November 28, 2026, and version 1.0.9 was submitted to App Review on November 30. Update, November 30, 2026: Apple approved 1.0.9 the same day, and it has been on the App Store since November 30. GrantTap for Mac is on the Mac App Store as version 1.0.7. On each computer where agents work, the helper is GrantTap MCP, installed from npm; version 0.8.218 was published there on November 30, and an installed helper keeps itself current.

GrantTap works with Claude Code, Codex, Cursor and Grok Build on your own computer. It does not run models, sell tokens or proxy provider access: your Claude, OpenAI, Cursor or xAI account keeps its own plan, limits and terms. Managed connection plans are sold through Apple in the iPhone and iPad app: Personal is $4.99 a month for two computers, Personal Plus $7.99 for five and Fleet $13.99 for fifteen, each starting with Apple's 7-day free trial for new subscribers. Mac Local is a one-time $39.99 purchase in the Mac app for local control and your own relay. These are US prices; the App Store shows the price in your storefront. The details are on the [pricing page](/pricing).

## What the phone does while the agent works

The phone has four jobs. It approves or denies tool calls: an approval card shows the tool and its parameters, the computer and the agent that asked, and your answer applies to that one call. It answers questions, such as a menu in which Claude asks you to choose. It writes messages into a running chat, by text, voice, photo or file. And it starts new tasks: pick the computer, the folder and the agent, then write the first message.

Everything that travels between the phone and the computer is end-to-end encrypted. The agents and your provider sign-ins stay on your computer. The relay in the middle routes ciphertext and sees bounded routing metadata such as opaque identifiers, timing and size, but not your prompts, commands or replies. The [security page](/security) lists exactly what each part can and cannot see.

The integrations are not equally deep, and GrantTap does not pretend they are. Each agent's page, for [Claude Code](/agents/claude-code), [Codex](/agents/codex), [Cursor](/agents/cursor) and [Grok Build](/agents/grok-build), lists what its route supports. Read that page before you rely on a phone decision for a particular agent.

## Approval modes, automations and compaction

Not every call deserves a tap. Each chat has its own approval mode, so a careful chat can keep asking for every action while a routine one runs with fewer interruptions. A project's deny rule and the global pause still win over any chat's mode, and question menus are never answered automatically: a mode may allow a supported action, but it never chooses an answer for you. The [questions and approvals chapter](/guide/questions-approvals) of the guide explains how a single decision differs from a rule for later ones.

Automations send a message into a chat on a schedule: once, every few hours, daily or by a cron expression, in the computer's time zone. The computer must be on; a run it missed is skipped, and the automation row says why. The [automations chapter](/guide/automations) walks through creating, pausing and running one now.

Long chats eventually fill the model's context. GrantTap shows how full a chat's context is, how many times it has been compacted, and lets you compact a Claude or Codex chat from the phone. For Claude chats the computer can also compact between turns once a threshold is crossed, using Claude Code's own /compact, so the compaction never interrupts a turn in progress. The [context and compaction chapter](/guide/context-compaction) shows where those controls live.

## The live map and the code map

Opened from a chat's menu, the live map shows what the agent is doing right now without making you read the transcript. The agent sits in the center and its work flies out to stations: files, terminal, network, browser, other agents, skills and so on. The map shows tool names only, not arguments or file contents, and trails the agent by a second or two. It works for Claude Code, Codex, Cursor and Grok chats; the [live map chapter](/guide/live-map) explains each station.

The code map, in Mesh, is different: it is a 3D map of a repository, with files drawn as towers. Since 1.0.8, tapping a file shows all of its functions, types and constants. That full file view needs GrantTap MCP 0.8.215 or newer on the computer and Engine 0.1.10 with Weavatrix 2.17.18. A map is a way to orient yourself and your agent before a change, not a verdict on the code; the [Graph and Health chapter](/guide/graph-health) explains why a missing measurement stays unknown rather than green.

## Usage: tokens by the hour

Version 1.0.8 added token spend to Usage: each hour's spend over the last 24 hours, and the chats and models that spent the most. It needs GrantTap MCP 0.8.215 or newer on the computer; an older helper simply sends no hourly figures, so update it first if the chart stays empty.

The numbers come from what each provider reports on your computer. They are not a provider invoice and do not turn a subscription window into a money budget, but they answer a practical question: which chat used the afternoon's allowance, and when. The [usage chapter](/guide/usage-reports) explains how to read them.

## Signing in, and chats in the browser

You can sign in to a GrantTap account with a passkey, with a login and password, or by scanning a QR with GrantTap on a signed-in iPhone. Every page of granttap.com has Sign in in its header; it opens the [account page](/account) with those three ways in.

Chats can also be read in a browser at [granttap.com/control](/control), but only after your iPhone gives your account the key. Chats are end-to-end encrypted, so a browser that signs in sees your computers but not your chats. On the iPhone you can tick "Give my GrantTap account the key to read my chats"; the account page offers the same step as "Get the key from my iPhone". Before you do, read the warning the site shows: with the key in your account, any browser signed in to it can read your chats, and if granttap.com is ever hacked, your conversations with your coding agents could be read without encryption. The key can be removed again on the account page or in the app, and the browser keeps its keys in its own storage, which is weaker isolation than the app's protected storage. Pair only a browser you trust.

## What is still in testing

Sending a video to an agent, with its frames sent as pictures, is in TestFlight testing and not on the App Store yet; there is no release date for it yet. The next update, also in testing, lets you give the chat key for browsers from Devices.

Signing a computer in to your account by scanning its pairing QR is part of version 1.0.9, which was in App Review when this story was written. Update, November 30, 2026: 1.0.9 has been on the App Store since November 30, so QR sign-in is no longer in testing. It needs GrantTap 1.0.9 on the phone and GrantTap MCP 0.8.216 or newer on the computer; with an older app or helper, a scan pairs the phone with the computer as before, and you sign in with a passkey or login.

## What to do next

If you already use GrantTap, update the app (to 1.0.9 since November 30) and let the helper update itself, then open Usage and a chat's live map: those are the two quickest ways to see what changed.

If you have not tried it, install the helper on one computer, link the phone and keep the first chat on its most careful approval mode until you know how your agent behaves. The [quick start](/guide/quick-start) covers each step.
`;
