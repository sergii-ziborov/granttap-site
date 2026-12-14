import type { BlogArticle } from "./articleTypes";

const editorialPaths: Record<string, string[]> = {
  "agent-approve-vs-granttap": ["apple-watch-coding-agent-approvals", "granttap-mesh-governance-allow-ask-deny-local-agents", "choose-a-mobile-coding-agent-workflow"],
  "claude-code-remote-control-vs-granttap": ["agent-approve-vs-granttap", "control-claude-code-codex-iphone-granttap", "coding-agents-on-your-phone-2026"],
  "self-hosted-granttap-relay-operations": ["coding-agent-iphone-notifications-troubleshooting", "messages-that-wait-for-the-computer", "granttap-agent-privacy-devices-tools-data"],
  "recover-unwanted-coding-agent-edits-git": ["granttap-review-agent-diffs-from-phone", "granttap-parallel-agents-worktrees-integration", "granttap-verify-agent-work-release-evidence"],
  "granttap-review-agent-diffs-from-phone": ["recover-unwanted-coding-agent-edits-git"],
  "granttap-windows-npm-ebusy-update": ["windows-wsl-coding-agents-iphone", "granttap-devices-runtime-login-cache-maintenance", "messages-that-wait-for-the-computer"],
  "choose-a-mobile-coding-agent-workflow": ["agent-approve-vs-granttap"],
  "granttap-devices-runtime-login-cache-maintenance": ["granttap-windows-npm-ebusy-update"],
  "local-cloud-hybrid-agent-boundaries": ["self-hosted-granttap-relay-operations"],
  "coding-agents-on-your-phone-2026": ["claude-code-remote-control-vs-granttap"],
  "antigravity-iphone-cli-ide-remote-sessions": ["control-claude-code-codex-iphone-granttap", "granttap-subscription-limits-auto-continue", "granttap-mesh-repositories-computers"],
  "lost-iphone-revoke-coding-agent-access": ["granttap-chat-key-browser-end-to-end-encryption", "granttap-agent-privacy-devices-tools-data", "connect-iphone-with-qr"],
  "windows-wsl-coding-agents-iphone": ["granttap-windows-npm-ebusy-update", "connect-iphone-with-qr", "granttap-devices-runtime-login-cache-maintenance", "messages-that-wait-for-the-computer"],
  "coding-agent-iphone-notifications-troubleshooting": ["self-hosted-granttap-relay-operations", "apple-watch-coding-agent-approvals", "messages-that-wait-for-the-computer", "granttap-agent-approval-request-lifecycle"],
  "apple-watch-coding-agent-approvals": ["agent-approve-vs-granttap", "coding-agent-iphone-notifications-troubleshooting", "granttap-agent-approval-request-lifecycle", "agent-approvals-at-the-execution-boundary"],
  "granttap-send-video-to-coding-agent-iphone": ["show-coding-agent-the-bug-reproduction", "granttap-chat-key-browser-end-to-end-encryption", "granttap-1-0-8-phone-control-coding-agents"],
  "granttap-chat-key-browser-end-to-end-encryption": ["lost-iphone-revoke-coding-agent-access", "granttap-agent-privacy-devices-tools-data", "granttap-send-video-to-coding-agent-iphone", "local-cloud-hybrid-agent-boundaries"],
  "agents-md-claude-md-project-instructions": ["granttap-better-coding-agent-task-briefs", "coding-agent-hooks-guardrails", "coding-agent-context-compaction-long-chats"],
  "coding-agent-hooks-guardrails": ["coding-agent-permission-modes-per-chat", "agents-md-claude-md-project-instructions", "agent-approvals-at-the-execution-boundary"],
  "show-coding-agent-the-bug-reproduction": ["granttap-send-video-to-coding-agent-iphone", "agents-md-claude-md-project-instructions", "granttap-verify-agent-work-release-evidence"],
  "granttap-1-0-8-phone-control-coding-agents": ["granttap-send-video-to-coding-agent-iphone", "coding-agent-permission-modes-per-chat", "granttap-chat-key-browser-end-to-end-encryption"],
  "coding-agent-permission-modes-per-chat": ["coding-agent-hooks-guardrails", "granttap-agent-approval-request-lifecycle", "granttap-mesh-governance-allow-ask-deny-local-agents"],
  "coding-agent-context-compaction-long-chats": ["agents-md-claude-md-project-instructions", "granttap-agent-context-fresh-evidence", "coding-agent-token-spend-usage-limits"],
  "coding-agent-token-spend-usage-limits": ["granttap-subscription-limits-auto-continue", "coding-agent-context-compaction-long-chats", "granttap-1-0-8-phone-control-coding-agents"],
  "code-maps-static-analysis-for-coding-agents": ["granttap-graph-health-investigate-code-boundaries", "granttap-mesh-repositories-computers", "granttap-1-0-8-phone-control-coding-agents"],
  "granttap-1-0-2-app-store-whats-new": ["granttap-iphone-ipad-app-store-launch", "granttap-mesh-repositories-computers", "granttap-devices-runtime-login-cache-maintenance"],
  "granttap-iphone-ipad-app-store-launch": ["granttap-subscription-limits-auto-continue", "granttap-mesh-repositories-computers", "control-claude-code-codex-iphone-granttap"],
  "granttap-subscription-limits-auto-continue": ["granttap-iphone-ipad-app-store-launch", "granttap-choose-ready-agent-task-route", "granttap-devices-runtime-login-cache-maintenance"],
  "granttap-mesh-repositories-computers": ["granttap-iphone-ipad-app-store-launch", "project-mesh-memory-handoff-less-duplicate-work", "move-a-task-without-losing-work"],
  "move-a-task-without-losing-work": ["project-mesh-memory-handoff-less-duplicate-work", "task-continuity-beyond-an-agent-session", "messages-that-wait-for-the-computer"],
  "messages-that-wait-for-the-computer": ["coding-agent-iphone-notifications-troubleshooting", "control-claude-code-codex-iphone-granttap", "move-a-task-without-losing-work", "local-cloud-hybrid-agent-boundaries"],
  "cortex-loom-inside-granttap-token-economy": ["project-mesh-memory-handoff-less-duplicate-work", "granttap-governance-native-enforcement-research", "cortex-loom-evidence-per-token"],
  "project-mesh-memory-handoff-less-duplicate-work": ["cortex-loom-inside-granttap-token-economy", "granttap-governance-native-enforcement-research", "task-continuity-beyond-an-agent-session"],
  "granttap-governance-native-enforcement-research": ["project-mesh-memory-handoff-less-duplicate-work", "cortex-loom-inside-granttap-token-economy", "mcp-skills-and-governance-status"],
  "control-claude-code-codex-iphone-granttap": ["claude-code-remote-control-vs-granttap", "antigravity-iphone-cli-ide-remote-sessions", "connect-iphone-with-qr", "task-continuity-across-agents", "granttap-mesh-governance-allow-ask-deny-local-agents"],
  "granttap-mesh-governance-allow-ask-deny-local-agents": ["governance-that-reaches-the-computer", "mcp-skills-and-governance-status", "microsoft-agent-365-mcp-tool-governance-september-2026"],
  "microsoft-agent-365-mcp-tool-governance-september-2026": ["granttap-mesh-governance-allow-ask-deny-local-agents", "mcp-skills-and-governance-status", "aws-agentcore-temporal-policy-agent-security-2026"],
  "aws-agentcore-temporal-policy-agent-security-2026": ["agent-approvals-at-the-execution-boundary", "granttap-mesh-governance-allow-ask-deny-local-agents", "anthropic-agent-security-incident-lessons-local-coding-agents"],
  "anthropic-agent-security-incident-lessons-local-coding-agents": ["local-cloud-hybrid-agent-boundaries", "agent-approvals-at-the-execution-boundary", "aws-agentcore-temporal-policy-agent-security-2026"],
  "governance-that-reaches-the-computer": ["granttap-mesh-governance-allow-ask-deny-local-agents", "microsoft-agent-365-mcp-tool-governance-september-2026"],
  "agent-approvals-at-the-execution-boundary": ["apple-watch-coding-agent-approvals", "coding-agent-hooks-guardrails", "granttap-mesh-governance-allow-ask-deny-local-agents", "aws-agentcore-temporal-policy-agent-security-2026"],
  "connect-iphone-with-qr": ["windows-wsl-coding-agents-iphone", "control-claude-code-codex-iphone-granttap", "task-continuity-across-agents"],
  "mcp-skills-and-governance-status": ["granttap-mesh-governance-allow-ask-deny-local-agents", "microsoft-agent-365-mcp-tool-governance-september-2026"],
};

export function relatedArticles(article: BlogArticle, articles: BlogArticle[]): BlogArticle[] {
  const preferred = editorialPaths[article.slug] ?? [];
  const candidates = [
    ...preferred,
    ...articles.filter(other => other.slug !== article.slug && other.en.category === article.en.category).map(other => other.slug),
    ...articles.filter(other => other.slug !== article.slug).map(other => other.slug),
  ];
  return [...new Set(candidates)].flatMap(slug => {
    const match = articles.find(other => other.slug === slug);
    return match ? [match] : [];
  }).slice(0, 3);
}
