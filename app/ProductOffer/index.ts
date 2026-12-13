export type OfferLocale = "en" | "ru";

/** Display catalog. Only Apple-verified receipts grant account entitlements. */
export const launchOffer = {
  version: "first-launch-2026-10-20", updatedOn: "2026-11-18", currency: "USD", billingPeriod: "month",
  plans: [
    { key: "personal", label: "Personal", usdCents: 499, computers: 2,
      productId: "com.ziborov.granttap.personal.solo.monthly" },
    { key: "personal_plus", label: "Personal Plus", usdCents: 799, computers: 5,
      productId: "com.ziborov.granttap.personal.monthly" },
    { key: "fleet", label: "Fleet", usdCents: 1399, computers: 15,
      productId: "com.ziborov.granttap.personal.studio.monthly" },
  ],
  macLocal: { label: "Mac Local", usdCents: 3999, billingPeriod: "one_time",
    productId: "com.ziborov.granttap.mac.license" },
} as const;

export type StoreState = "invitation" | "review" | "live";

/** App Store Connect record shared by the iPhone, iPad and Mac apps. */
export const appStoreId = "6809739366";
export const appStoreListingURL = `https://apps.apple.com/app/id${appStoreId}`;

type VersionInReview = { version: string; submittedOn: string };
type PublishedVersion = { version: string; publishedOn: string };

/**
 * The single release manifest. Store availability is verified separately from copy and prices.
 * After Apple publishes a version, set its state to "live", storeURL to appStoreListingURL and
 * publishedOn to the day Apple released it (the UTC date App Store Connect and the public App
 * Store list); `previous` keeps the version it replaced, firstPublishedOn stays the first release.
 * `inReview` names a later version only while Apple reviews it; a TestFlight-only build is never
 * named here. `mcp` is what `npm view granttap-mcp version` reports. Purchases: subscriptions are
 * sold in the App Store iPhone and iPad app; Mac Local's purchase screen is in the Mac app, so it
 * follows the Mac app's availability.
 */
export const releaseAvailability = {
  checkedOn: "2026-12-13",
  ios: { state: "live" as StoreState, storeURL: appStoreListingURL as string | null, submittedOn: null as string | null,
    version: "1.0.12", publishedOn: "2026-12-08" as string | null, firstPublishedOn: "2026-11-13" as string | null,
    previous: { version: "1.0.11", publishedOn: "2026-12-02" } as PublishedVersion | null,
    inReview: null as VersionInReview | null },
  mac: { state: "live" as StoreState, storeURL: appStoreListingURL as string | null, submittedOn: "2026-11-30" as string | null,
    version: "1.0.10", publishedOn: "2026-12-02" as string | null, firstPublishedOn: "2026-11-24" as string | null,
    previous: { version: "1.0.7", publishedOn: "2026-11-27" } as PublishedVersion | null,
    inReview: null as VersionInReview | null },
  mcp: { channel: "npm", version: "0.8.246", publishedOn: "2026-12-13" },
  managedPurchases: "live" as StoreState, macLocalPurchase: "live" as StoreState,
} as const;

type Requirement = { app: string; appBuild?: string; mcp?: string; beta?: true };

/**
 * What each scenario the site promotes needs on the phone and on the computer: the oldest
 * GrantTap app version (and build, when only part of a version's builds carries it) and the
 * oldest GrantTap MCP. Tests keep every entry at or below the published versions above, so a
 * TestFlight-only or unpublished feature cannot be promoted as available.
 */
export const capabilityRequirements = {
  qrSignIn: { app: "1.0.9", mcp: "0.8.216" },
  video: { app: "1.0.10" },
  browserChatKey: { app: "1.0.10" },
  tokensByTool: { app: "1.0.11", mcp: "0.8.223" },
  meshSkills: { app: "1.0.11", mcp: "0.8.223" },
  queueEditsOnComputer: { app: "1.0.11", mcp: "0.8.223" },
  changedFilesByRequest: { app: "1.0.12" },
  antigravity: { app: "1.0.12", appBuild: "353", mcp: "0.8.234", beta: true },
  /** Until MCP 0.8.243 the Antigravity route was refused in every Mesh Project (its adapter README). */
  antigravityInMeshProject: { app: "1.0.12", appBuild: "353", mcp: "0.8.243", beta: true },
  antigravityDesktopCatalog: { app: "1.0.12", appBuild: "353", mcp: "0.8.246", beta: true },
} as const satisfies Record<string, Requirement>;

export type Capability = keyof typeof capabilityRequirements;

/** Numeric comparison of dotted versions: negative when a is older than b. */
export function compareVersions(a: string, b: string): number {
  const left = a.split(".").map(Number), right = b.split(".").map(Number);
  for (let index = 0; index < Math.max(left.length, right.length); index++) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0);
    if (difference) return difference;
  }
  return 0;
}

/** "Beta · requires GrantTap 1.0.12 (353) or later on iPhone or iPad and GrantTap MCP 0.8.234 or later". */
export function requirementText(capability: Capability, locale: OfferLocale): string {
  const need: Requirement = capabilityRequirements[capability];
  const app = need.appBuild ? `${need.app} (${need.appBuild})` : need.app;
  const text = locale === "ru"
    ? `нужны GrantTap ${app} или новее на iPhone или iPad${need.mcp ? ` и GrantTap MCP ${need.mcp} или новее` : ""}`
    : `requires GrantTap ${app} or later on iPhone or iPad${need.mcp ? ` and GrantTap MCP ${need.mcp} or later` : ""}`;
  return need.beta ? `Beta · ${text}` : text[0].toUpperCase() + text.slice(1);
}

export function localizedProductPath(path: string, locale: OfferLocale): string {
  if (locale === "en") return path;
  const url = new URL(path, "https://granttap.com");
  url.searchParams.set("lang", "ru");
  return url.pathname + url.search + url.hash;
}

export function usdPrice(cents: number, locale: OfferLocale = "en"): string {
  return `$${(cents / 100).toFixed(2).replace(".", locale === "ru" ? "," : ".")}`;
}

export function installationAction(locale: OfferLocale, platform: "ios" | "mac" = "ios") {
  const url = releaseAvailability[platform].storeURL;
  const store = platform === "mac" ? "Mac App Store" : "App Store";
  return url
    ? { href: url, label: locale === "ru" ? `Загрузить в ${store}` : `Download on the ${store}` }
    : { href: localizedProductPath("/support#contact", locale),
      label: locale === "ru" ? "Запросить приглашение в TestFlight" : "Request a TestFlight invitation" };
}

export function calendarDate(day: string | null, locale: OfferLocale): string {
  if (!day) return "";
  return new Date(`${day}T12:00:00Z`).toLocaleDateString(locale === "ru" ? "ru-RU" : "en-US",
    { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).replace(/\s*г\.$/, "");
}

/** One honest sentence about where a platform can be installed today. */
export function availabilityNote(locale: OfferLocale, platform: "ios" | "mac" = "ios"): string {
  const release = releaseAvailability[platform];
  const device = platform === "mac" ? "Mac" : locale === "ru" ? "iPhone и iPad" : "iPhone and iPad";
  if (release.storeURL) {
    const store = platform === "mac" ? "Mac App Store" : "App Store";
    const purchases = platform === "mac"
      ? locale === "ru" ? "Подписки и разовая покупка Mac Local оформляются через Apple в приложении." : "Subscriptions and the one-time Mac Local purchase are made through Apple in the app."
      : locale === "ru" ? "Подписки оформляются через Apple в приложении." : "Subscriptions are purchased through Apple in the app.";
    const next = release.inReview ? locale === "ru"
      ? ` Версия ${release.inReview.version} отправлена в App Review ${calendarDate(release.inReview.submittedOn, locale)}.`
      : ` Version ${release.inReview.version} was submitted to App Review on ${calendarDate(release.inReview.submittedOn, locale)}.` : "";
    return locale === "ru"
      ? `GrantTap ${release.version} для ${device} — бесплатная загрузка в ${store}. ${purchases}${next}`
      : `GrantTap ${release.version} for ${device} is a free download on the ${store}. ${purchases}${next}`;
  }
  if (release.state === "review") return locale === "ru"
    ? `GrantTap ${release.version} для ${device} на проверке App Review с ${calendarDate(release.submittedOn, locale)}. Пока Apple не одобрит версию, приложение доступно по приглашению в TestFlight.`
    : `GrantTap ${release.version} for ${device} is in App Review, submitted on ${calendarDate(release.submittedOn, locale)}. Until Apple approves it, the app is available by TestFlight invitation.`;
  return locale === "ru"
    ? `GrantTap для ${device} доступен по приглашению в TestFlight.`
    : `GrantTap for ${device} is available by TestFlight invitation.`;
}

export function monthlyPlansSummary(locale: OfferLocale): string {
  return launchOffer.plans.map(plan => locale === "ru"
    ? `${plan.label}: ${usdPrice(plan.usdCents, locale)} в месяц — до ${plan.computers} компьютеров`
    : `${plan.label}: ${usdPrice(plan.usdCents)} per month — up to ${plan.computers} computers`).join("; ") + ".";
}
