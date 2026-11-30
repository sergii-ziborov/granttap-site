export const body = String.raw`
A long session with a coding agent has a natural rhythm. The first hour is sharp: the agent remembers every file it opened and every constraint you mentioned. Somewhere later it starts asking things you already answered, or quietly undoes a decision from the morning. Often nothing is broken. The conversation has simply outgrown the model's context, and the agent is now working from a summary of what happened rather than the record itself.

That summary step is called compaction, and every serious coding agent does some form of it. Understanding what it keeps, what it drops and when it happens turns a mysterious decline into something you can plan for. This guide covers how context fills up, how to compact on purpose, and when a fresh chat is the better tool.

## What fills the context window

The context is everything the model sees on a given turn: your messages, its replies, the files it read, the output of every command and tool call, and the instructions loaded at the start. In coding work the largest part is rarely the conversation. It is tool output: a full test log, a long diff, a file read in full when ten lines would do, a search that returned hundreds of matches.

That is why two chats of the same length in messages can be very different in tokens. A chat that runs the whole test suite after every edit fills much faster than one that runs a single focused test. Reading the agent's tool calls, not just its prose, tells you where the room went. It also suggests the cheapest fix: ask for narrower reads and shorter outputs before the window is full, not after.

## What compaction keeps and what it loses

When the window approaches its limit, the agent asks the model to summarise the conversation so far and continues from that summary. Claude Code does this automatically near the limit and also offers a /compact command you can run yourself, optionally with instructions about what to keep. Codex can compact a conversation too. The exact behaviour varies by tool and version, so treat the details in their documentation as the reference.

A summary keeps the main storyline well: the goal, the files involved, the approach chosen. It tends to lose the texture: the exact wording of an error, the one-line reason you rejected an alternative, the constraint you mentioned once in passing. Those are precisely the details that stop an agent from repeating a mistake. After a compaction, the agent is not forgetful in a random way; it is forgetful in a predictable way, about small, specific facts.

## Compact on purpose, between steps

Automatic compaction happens when the window is nearly full, which is often in the middle of something. A better habit is to compact deliberately at natural boundaries: after a feature is finished and tested, after a long investigation has reached a conclusion, before switching to a different part of the codebase. At those points the summary has a clean story to tell and nothing important is half-done.

When you compact by hand, say what matters. Most agents let you add guidance to the compaction, such as keeping the list of decisions, the open questions and the failing test names. Then check the first reply after compaction: ask the agent to restate the goal and the constraints in a few lines. If something important is missing, add it back now, while you still remember it, instead of discovering the gap three edits later.

Avoid compacting in the middle of a failure. If tests are red and the agent is halfway through diagnosing why, the summary will capture that something is broken but often not the exact error text and the hypotheses already ruled out. Either finish the diagnosis first or copy the error and the ruled-out causes into the task notes before compacting.

## Put durable facts outside the chat

The most reliable way to survive compaction is not to depend on it. Requirements, architectural decisions and conventions that should outlive one conversation belong in files: a project instructions file that the agent loads at the start, a short design note in the repository, a checklist in the task description. Those are read fresh on every session and do not pass through a summary.

A useful pattern for long tasks is a running notes file. Ask the agent to append each decision and its reason as it goes, along with commands that verify the work. When the chat is compacted, or when you start a new one, the notes file carries the state forward exactly. It also gives a reviewer a readable record of why the code looks the way it does.

## When to start fresh instead

Compaction is the right tool when the next step depends on the recent conversation. It is the wrong tool when the conversation is mostly noise: a long debugging session that ended in a one-line fix, an exploration of three approaches of which you kept one. In those cases a new chat with a short, precise brief, pointing at the notes file and the relevant files, usually beats a summary of everything that went wrong first.

Another signal is drift. If the agent keeps reintroducing something you removed, or argues for an approach you rejected, a compaction may have dropped the reason. Restating it helps once. If it happens again, a fresh chat with the decision written into the brief is cheaper than a running argument with a summary.

A new chat does not mean losing the history. The old conversation stays available, and you can take exactly what you need from it: the final decision, the verification command, the commit reference. A good brief for the new chat fits in a few paragraphs: the goal, the current state, what has been tried and rejected, which files to read first and how to tell that the work is done.

## How GrantTap shows context and compaction

GrantTap shows how full a chat's context is from the ring beside the model, and the Context sheet shows the tokens in use and, where the provider reports them, what fills the context and how much is free. The numbers come from the provider's own report on your computer. Claude does not report its window size, so for Claude chats GrantTap shows tokens rather than a percentage and does not invent a compaction point.

The Context compaction section shows how many times the chat has been compacted, when the last compaction happened and who triggered it, and, where the provider reports it, the size before and after. Compact now runs the provider's own compaction, /compact for Claude Code or Codex's own compaction, after a confirmation that details of older messages may drop out of context. For Claude chats you can also let the computer compact between turns once a threshold is crossed; the default is 400k tokens, adjustable from 100k to 900k. For Codex the threshold is off by default and can be set up to nine tenths of the model's window. Compacting between turns means a compaction never cuts a turn in half. The [context and compaction chapter](/guide/context-compaction) shows each control, and the [chat chapter](/guide/chat) explains the ring beside the model.

## In short

Context is a budget that tool output spends fastest. Compaction keeps the story and loses the details, so compact at clean boundaries, tell the agent what to keep and check what it remembers afterwards.

Write decisions into files that every session reads. And when a chat is mostly noise, a new one with a sharp brief is the faster way forward.
`;
