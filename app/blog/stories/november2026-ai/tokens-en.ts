export const body = String.raw`
The first sign that a coding agent is expensive is rarely an invoice. It is a message in the middle of the afternoon saying that the usage limit has been reached and work can resume in a few hours. By then the question is no longer how much was spent but where it went, and the answer is surprisingly hard to reconstruct from memory.

Token spend in agent work does not behave like a chat with an assistant. A single instruction can trigger dozens of model calls, tool outputs that dwarf the conversation, and helper runs you never see directly. This guide explains where tokens actually go, how subscription windows differ from pay-per-use billing, and how to keep a long day of agent work inside its limits without slowing it down.

## Two ways to pay for the same tokens

Coding agents are paid for in two broad ways. With pay-per-use API access, every input and output token has a price, and the bill grows with use. With a subscription, you pay a fixed amount and the provider limits how much you can use within rolling windows, commonly a window of a few hours and a weekly one. The two models change what "expensive" means. On the API, waste costs money. On a subscription, waste costs time, because the window closes earlier.

Check which one each of your agents uses, and on which account. It is common to have one agent on a personal subscription and another on a company API key, and the right habits differ. The provider's own usage page or command is the authority on limits and charges; anything else, including the tools described below, is an observation that helps you act before the limit, not a replacement for it.

## Where the tokens actually go

Most of the tokens in a coding session are input, not output. Each turn sends the model the accumulated context: instructions, earlier messages, file contents and tool results. A file read early in the session is paid for again, as input, on every later turn while it stays in context. Providers reduce that cost with prompt caching, where a repeated prefix is cheaper to read, which is why reports often split input into cached and new.

The big consumers are predictable. Reading whole files when a function would do. Running the full test suite and pasting its entire output back. Broad searches that return hundreds of matches. Long-running chats whose context is close to full on every turn. And parallel work: sub-agents and helper runs each carry their own context and their own spend, even when they report back with a single paragraph.

Retries are the quiet consumer. When a command fails and the agent tries again with a small change, each attempt carries the whole context with it. A loop of five failed attempts at a flaky test can cost more than the feature it was meant to verify. Watching for repeated near-identical tool calls, and stepping in after the second or third, is often the single most effective saving.

## Habits that keep spend in proportion

The cheapest token is the one the agent never reads. Ask for targeted reads, ask tests to run by name and report failures only, and keep generated files and dependency folders out of searches. Write the project's conventions into an instructions file once instead of re-explaining them in every chat. Compact or restart long chats at natural boundaries so that every turn does not carry the whole morning with it.

Match the model to the task as well. Planning a difficult change may deserve the strongest model and a high reasoning effort; renaming a variable across a folder does not. Many agents let you choose the model and effort per session or per chat. And be deliberate with parallelism. Five sub-agents finish faster than one, but they also spend roughly five times the context. Use them when the speed is worth it, not by default.

## When a limit stops the work

A limit does not have to mean a lost afternoon. Before a long run, check how much of the current window remains and when it resets. If a run is likely to cross the limit, split it so that the part that needs you happens first, and the remainder can continue after the reset. Queue the next instruction rather than relying on being at the keyboard when the window reopens.

It also helps to know which run hit the limit. When one chat starts several helper runs, for example a batch of image generations or parallel test investigations, a single limit can stop all of them at once. Seeing them grouped under the chat that started them, each with how it ended, makes it obvious whether the work finished, failed or simply waited for the window.

If the account is shared, agree on it in advance. When several people or several agents use one account, they draw on the same window, and someone else's long run can close it in the middle of your task. A simple rule, scheduling long batch runs for times when nobody needs interactive work, avoids most of those collisions.

## What GrantTap shows about spend

GrantTap 1.0.8 for iPhone and iPad added tokens to Usage: each hour's spend over the last 24 hours, and the chats and models that spent the most. It needs GrantTap MCP 0.8.215 or newer on the computer, which reads the figures from each provider's own reports. That answers the practical questions quickly: was the spike this morning one chat or many, and was it the expensive model or the cheap one? The [usage chapter](/guide/usage-reports) explains how to read the figures and why they are observations rather than a provider bill.

In a chat, a ring beside the model shows how much of the provider's subscription window is left, and a tap opens the windows with their reset times. A chat stopped by a limit can continue by itself when the window has room again, and messages you queue from the phone wait out the limit instead of failing. Runs a chat started hang beneath it with how each one ended, including hitting the usage limit. The story on [subscription limits](/blog/granttap-subscription-limits-auto-continue) and the [limits chapter](/guide/limits) cover these controls, and the [sub-chats chapter](/guide/chat-tree) shows the run tree. GrantTap does not sell or proxy tokens; your provider account keeps its own plan, limits and terms.

## A weekly review in ten minutes

Once a week, look back instead of forward. Which chats used the most tokens, and did their results justify it? Did any limit stop work at a bad moment, and could the run have been split? Which model did most of the work, and would a lighter one have done? Are there repeated large tool outputs that a narrower command would avoid?

None of this requires precise accounting. Spend becomes manageable as soon as it becomes visible by hour, by chat and by model. Then the decisions are ordinary engineering decisions: read less, run narrower, choose the right model, and plan long runs around the window instead of discovering it at three in the afternoon.
`;
