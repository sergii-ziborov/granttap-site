export const englishOnlyPublicRoutes = [
  "/agents/claude-code", "/agents/codex", "/agents/cursor", "/agents/grok-build",
  "/project-mesh", "/grok-bot", "/apple-watch-coding-agents",
] as const;

export function isEnglishOnlyPublicRoute(path: string): boolean {
  return englishOnlyPublicRoutes.some(route => route === path.replace(/\/$/, ""));
}
