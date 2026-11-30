export const body = String.raw`
Every coding agent eventually asks the same question in different words: may I do this? It wants to edit a file, run a test, install a package, call an MCP tool or push a branch. How often it asks, and what it does when nobody answers, is set by its permission mode. That setting quietly decides two things at once: how safe the work is and how much of your day goes to tapping Allow.

Most people pick one mode on the first day and never revisit it. That is usually the wrong shape. A refactor in a throwaway branch, a dependency upgrade and a production configuration change deserve different amounts of trust, and modern agents let you set that trust per session or per chat. This guide is about choosing it deliberately.

## What a permission mode actually controls

Strip away the product names and a permission mode answers three questions. Which actions run without asking? Which actions always ask? And which actions are refused outright, whatever anyone answers? Reading files is usually in the first group. Editing files, running shell commands and calling network tools move between the first two groups depending on the mode. A good setup also has a third group that no mode can unlock, such as pushing to a protected branch or touching secrets.

Agents describe these choices differently, so read your own tool's documentation rather than assuming. Claude Code has named permission modes, from asking before changes, through accepting file edits automatically and a plan mode that proposes work without changing files, to a mode that bypasses permission prompts entirely; its settings also accept allow and deny rules for specific tools and commands. Codex separates an approval policy, which says when to ask you, from a sandbox, which limits what commands can write to and reach. Cursor and Grok Build have their own controls. The vocabulary differs, but the three questions are the same.

## The sandbox and the prompt are different defences

It is tempting to treat approval prompts as the security boundary. They are not, or not on their own. A prompt depends on a person reading it carefully, and people approve hundreds of similar prompts without reading the last fifty. A sandbox is mechanical: if a command cannot write outside the workspace or reach the network, it does not matter how tired the reviewer was.

The practical rule is to let the sandbox carry the weight and use prompts for decisions that genuinely need judgement. An agent confined to its workspace can be allowed to run tests freely, because the worst outcome is a broken branch. An agent with network access and your credentials deserves prompts on the actions that leave the machine: pushes, deployments, package publishing, messages to other people. When a prompt appears for something the sandbox already makes harmless, that is a sign the mode is stricter than it needs to be.

## Match the mode to the task, not to the agent

Instead of one mode per agent, think in terms of task risk. Exploration and planning, where the agent reads code and proposes a design, can run in a read-only or plan-style mode and should not need any approvals. Routine changes in a separate branch or worktree, where tests verify the result, can accept edits and run local commands automatically. Work that touches deployment, data migrations, billing or credentials should go back to asking for each consequential action.

The useful test is simple. Ask what the worst plausible mistake in this task would be, and whether you could undo it in five minutes. If yes, give the agent room. If not, keep the prompts, and make sure each one shows enough detail to decide: the exact command, the file path, the target branch. An approval you cannot evaluate is not an approval; it is a delay.

## Rules that no mode should override

A per-task mode is a convenience. Some limits should sit above it and stay put whichever mode a chat is in. Typical examples are a deny on force-pushing, on reading files that hold secrets, on running unknown install scripts, and on calling MCP servers the project has not reviewed. Put these in the strongest layer your tools offer, such as project settings, managed policy or a hook, rather than relying on every chat to remember them.

Write the rules down where the agent can read them too. An agent that knows the boundary rarely asks to cross it, which means fewer prompts and fewer chances to approve something by reflex. When an agent does hit a deny, treat it as information: either the task needs a different approach, or the rule needs a deliberate, reviewed change, not a one-off exception.

## How GrantTap keeps the mode per chat

GrantTap brings these decisions to the phone and keeps them per chat. Each chat has its own approval mode, so a careful chat about a release can keep asking for every action while a chat fixing tests runs with fewer interruptions. An approval card shows the tool, its parameters, the computer and the agent, and your Allow or Deny answers that one call. A mode may allow supported actions automatically, but question menus are never answered for you, and a chat's automatic allowing counts only after its computer confirms it.

Above the chat sits the project. Mesh Governance lets you allow, ask or deny skills, MCP servers and shell access for a whole Mesh, and each linked computer reports whether it applied those rules. A project's deny rule and the global pause win over any chat's mode, and the guide is explicit that Allow all actions in a chat does not switch off Governance or widen Codex's own workspace sandbox. When you start a Task from the phone, New Task also offers Claude's own permission mode, and the first turn runs in the mode you chose. The [questions and approvals chapter](/guide/questions-approvals) and the [Governance chapter](/guide/governance) describe both layers, and [Mesh](/project-mesh) explains the project scope.

One fix in this area was still in App Review when this story was written: version 1.0.9 for iPhone and iPad, submitted on November 30, keeps approval modes as you set them when you pair a second computer. Update, November 30, 2026: 1.0.9 has been on the App Store since November 30; with an older version, check a chat's mode after adding a computer.

## A short checklist

Before a long run, decide the mode out loud. Is the work in a branch or worktree you can throw away? Does the sandbox stop writes outside the workspace and calls to the network you did not intend? Which actions would you regret, and do they still ask? Are the project-wide denies in place where every chat inherits them? Can you read and answer an approval from where you will be, with enough detail on the card to decide?

Permission modes are not a setting to minimise. They are how you tell an agent how much you trust this particular piece of work. Set them per task, let the sandbox carry the routine risk, keep prompts for decisions that matter and keep a small set of rules that no mode can override.
`;
