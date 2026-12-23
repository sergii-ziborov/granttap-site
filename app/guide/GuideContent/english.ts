export const englishGuide = {
  "quick-start": {
    title: "Connect GrantTap and send your first task",
    summary: "Connect a computer to GrantTap, find a test conversation and verify the first reply from your iPhone.",
    body: `## Prepare the computer {#computer}

Install GrantTap on your iPhone or iPad. The built-in demo lets you practice opening a task and answering a question without a computer. To work live, [install the GrantTap helper](/guide/en/installation) on a computer where a supported coding agent is installed and signed in.

## Connect your phone {#connect}

In the computer's GrantTap connection card, choose **Add a phone** and open **Devices → Add a device → Scan QR** on your iPhone. Scan the one-time QR directly from the computer. If both devices already use the same GrantTap account, check Devices for your computer first. Keep connection QR codes private. A browser sign-in QR serves a different purpose.

## Make a first run {#task}

Open New Task, select the computer and a scratch repository, and choose Claude Code or Codex if available. Ask the agent to summarize the scratch README without changing files. You can also continue a conversation already visible from that computer. Check the project, provider and computer on the task before sending.

## Verify the reply {#message}

Read the receipt on the original message and check that the expected reply appears in the same conversation. If the provider requests sign-in or the reply stalls, follow [provider sign-in](/guide/en/provider-sign-in) or [message delivery](/guide/en/message-delivery).`,
  },
  installation: {
    title: "Install GrantTap and its computer helper",
    summary: "Install the iPhone app and the npm helper on your coding computer, and check the local provider integration.",
    body: `## Install the app

Download [GrantTap from the App Store](https://apps.apple.com/app/id6809739366). The Apple Watch companion communicates through its paired iPhone. Install the helper on each computer you separately want to use for agent work.

## Prepare and check the helper

Install Node.js 22.13 or newer. In your normal user account on the computer, run:

\`\`\`bash
npm install --global granttap-mcp
granttap setup
granttap status
\`\`\`

Setup configures GrantTap's own integrations and background helper. Install and sign in to your coding agent using the provider's instructions. On Windows with WSL, keep Node, the helper, your agent and the working directory in the same environment. Use the same user for setup and the usual provider session.

## Connect the computer

Pair the phone using [the quick start](/guide/en/quick-start#connect). If the computer is visible and a specific agent is absent, check [provider sign-in](/guide/en/provider-sign-in) before changing any pairing.`,
  },
  "provider-sign-in": {
    title: "Sign in to a coding provider on the right computer",
    summary: "Identify the agent and account that need attention and return to the original GrantTap task after sign-in.",
    body: `## Identify which account needs attention

Open the affected Task and check its provider and computer. A GrantTap account connects devices. Model access belongs to the agent's own provider account on that computer. A good GrantTap connection can still show a provider sign-in request.

## Complete the provider flow

Use the sign-in card for the selected agent when offered, or complete the provider's documented sign-in on that computer. Check the provider's domain before entering credentials. For Antigravity, follow [Google's CLI setup](/agents/antigravity) on the computer. Keep tokens and one-time codes out of the chat.

## Return to the original Task

Check provider readiness in Devices or with \`granttap status\`. Then inspect the original message and its receipt in the same chat. Some flows resume after sign-in. Use [the delivery guide](/guide/en/message-delivery) to decide when a retry is appropriate.`,
  },
  "questions-approvals": {
    title: "Answer agent questions and approve tool requests",
    summary: "Check the request, decide on the exact action and verify whether the computer applied your answer.",
    body: `## Read the request

Open Needs You or tap the notification. Check the task, computer, working directory, action and parameters before making a decision. Questions ask the agent's user for information or a choice. Tool approvals ask for permission to perform a specific action.

## Decide and confirm

For an action you recognize and intend to allow, use the one-time choice where supported. Deny an unexpected action or open the iPhone for more context. The watch is useful for simple decisions. Use the phone for details that need more screen space.

## Check the outcome

Read the approval's receipt in the Task. An alert or a button press is evidence of attention or intent. The computer's confirmation shows which decision applied. If the original request has expired or disappeared, inspect the live task before asking the agent to repeat an action.`,
  },
  notifications: {
    title: "Find missing GrantTap notifications",
    summary: "Trace alerts from the live task to iPhone or Apple Watch, and check a request without sending it twice.",
    body: `## Find the live request

Open GrantTap and look in Needs You. If the request is there, answer it once in the original Task. If it is absent, check the agent and computer selected for the Task and whether the agent has already moved on.

## Check iPhone and Apple Watch delivery

In iPhone Settings, check notification permission for GrantTap and the currently active Focus. Then check GrantTap in the Watch app on the paired iPhone. With the iPhone unlocked, Apple normally presents the notification on the phone. With it locked, routing to the watch depends on watch state, connection and settings.

## Verify with a dedicated test

Create one harmless question in a scratch task. Observe the iPhone first, then repeat with the phone locked if you need to check the watch. Compare the alert with the request in Needs You. [Read the approvals guide](/guide/en/questions-approvals) before allowing any request.`,
  },
  "message-delivery": {
    title: "Check message delivery without duplicating work",
    summary: "Read relay, computer and agent receipts to decide what to do with a waiting message or incomplete reply.",
    body: `## Open the original receipt

Tap the status of the message you sent. Waiting for the computer means the encrypted message left your phone. Received by computer means the computer acknowledged it. Agent activity is later evidence from the native run. Check the chat history for the answer or progress you expect.

## Decide based on the last confirmed step

If the computer is offline, a queued message may wait for it. If the computer received the message and the agent is still working, monitor that task before retrying. An agent may also be waiting for a decision, a provider login or a limit reset.

## Recover in the same Task

Use the original operation's retry when the app reports a retryable failure. When the receipt is uncertain, inspect the transcript and computer first. Sending the same instruction as a fresh message can ask for the action twice. See [troubleshooting](/guide/en/troubleshooting) for a quick check in a scratch task.`,
  },
  limits: {
    title: "Understand agent limits and auto-continue",
    summary: "Read reported quotas, reset times and queue behavior, and distinguish coding-provider limits from your GrantTap plan.",
    body: `## Read what the provider reported

The model button or limit sheet can show remaining capacity and a reset time when the provider and helper supply those values. A stale or missing reading does not establish a percentage. When the provider reports that a limit was reached, check the named model or quota and the time zone of the reset.

## Check what will happen to the Task

Read the waiting message and the Auto-continue switch in the affected chat. When the route supports it and the setting is enabled, GrantTap can retry after the provider limit allows work again. Check the Task's receipt and transcript when the reset passes.

## Check the right subscription

GrantTap's plan covers managed connectivity for the plan's computers. Model quotas, credentials and costs stay with the provider. Check the provider account for exact limits and [GrantTap pricing](/pricing) for connection plan details.`,
  },
  troubleshooting: {
    title: "Troubleshoot a missing computer or a stuck task",
    summary: "Check the helper, pairing, provider login and original message before changing account or connection settings.",
    body: `## Check the computer {#connection}

In Devices, find the exact computer that owns the task. Check that it is awake and connected, then run \`granttap status\` on that computer under the usual user. If the helper or provider is missing, use [installation](/guide/en/installation) or [provider sign-in](/guide/en/provider-sign-in).

## Check the Task

Verify provider, folder and current conversation. Open the original message receipt and check Needs You. A waiting approval, a busy provider and a missing acknowledgement need different actions. Follow [message delivery](/guide/en/message-delivery) before resending.

## Reproduce with one safe input

Run a read-only request against a sample README and record the time, app and helper versions, which computer you selected, and the last confirmed status. If you contact [support](/support), share those details without credentials, QR codes or private chat content.`,
  },
  security: {
    title: "Understand GrantTap privacy and browser chat keys",
    summary: "See which devices can read a chat, how the browser key changes access and what the relay and model provider handle.",
    body: `## Follow the data

A coding agent runs on the selected computer, where its repository checkout is stored. Your model provider can receive context under its own policies. GrantTap's relay handles routing metadata and encrypted content. Paired devices can read the chat messages or attachments they receive.

## Add browser access only where you need it

In GrantTap's Devices, use Chat key for browsers if you want the signed-in browser on granttap.com to read chats. The key lets an authorized browser decrypt the chats it receives. Use a browser profile you control, review account sessions and avoid enabling access on a shared computer.

## Review access after a device is lost

Use a trusted device to review the account's sessions and remove the affected device from each relevant computer's paired devices. Account session revocation and removing a paired phone are separate operations. Review [the security page](/security) and [privacy policy](/privacy) before sharing diagnostic material.`,
  },
} as const;

export type EnglishGuideChapter = keyof typeof englishGuide;

export function englishGuidePath(slug: string): string | undefined {
  return Object.hasOwn(englishGuide, slug) ? `/guide/en/${slug}` : undefined;
}
