// Dates of the last substantive chapter edits, from the site history.
const revisions: ReadonlyArray<readonly [string, readonly string[]]> = [
  ["2026-11-04", ["walkthrough", "handoff", "workspaces", "knowledge-context", "skills-mcp-shell", "capability-setup", "audit-evidence", "security", "security-lock", "cache-storage", "devices-watch", "offline-storage", "self-hosted"]],
  ["2026-11-05", ["project-configuration"]],
  ["2026-11-07", ["message-delivery"]],
  ["2026-11-11", ["request-recovery", "notifications", "graph-health"]],
  ["2026-11-12", ["engine"]],
  ["2026-11-14", ["restrictions"]],
  ["2026-11-17", ["browser-control"]],
  ["2026-11-24", ["demo-project", "new-task", "now-tasks", "task-execution", "chat-tree", "chat", "live-map", "context-compaction", "questions-approvals", "needs-you-actions", "transcript-sources", "changes-worktrees", "automations", "mesh-projects", "delegation", "usage-reports", "device-management", "subscription", "troubleshooting", "glossary"]],
  ["2026-11-30", ["quick-start", "pairing", "mac-app", "quotes", "members", "account-recovery", "licenses-and-purchases"]],
  ["2026-12-02", ["files-voice"]],
  ["2026-12-05", ["message-queue", "governance", "provider-sign-in", "updates"]],
  ["2026-12-12", ["coverage", "installation"]],
  ["2026-12-13", ["limits", "providers"]],
];

export const guideOverviewUpdated = revisions.at(-1)![0];
export const guideChapterUpdates: Readonly<Record<string, string>> = Object.fromEntries(
  revisions.flatMap(([day, slugs]) => slugs.map(slug => [slug, day])),
);

export function guideRevisionLabel(day: string): string {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "long", timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}
