/** The oldest build the service still serves on each channel; zero means no requirement. */
export type AppRequirements = { minimumBuild: { ios: number; macos: number; testflight: number } };

function build(value: string | undefined): number {
  const text = value?.trim() ?? "";
  return /^\d{1,9}$/.test(text) ? Number(text) : 0;
}

/**
 * `GRANTTAP_MINIMUM_BUILD_IOS`, `_MACOS` and `_TESTFLIGHT` set the minimums. Unset or malformed is 0, so a
 * configuration mistake never sends every install to the update screen. Builds up to 396 do not ask.
 */
export function appRequirements(env: Record<string, string | undefined> = globalThis.process?.env ?? {}):
  AppRequirements {
  return { minimumBuild: { ios: build(env.GRANTTAP_MINIMUM_BUILD_IOS), macos: build(env.GRANTTAP_MINIMUM_BUILD_MACOS),
    testflight: build(env.GRANTTAP_MINIMUM_BUILD_TESTFLIGHT) } };
}
