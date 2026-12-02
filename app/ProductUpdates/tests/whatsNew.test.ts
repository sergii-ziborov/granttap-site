// @vitest-environment node
import { describe, expect, it } from "vitest";
import { releaseAvailability } from "../../ProductOffer";
import { helperRelease, versionHistory } from "..";
import { whatsNew } from "../whatsNew";

describe("what's new", () => {
  it.each(["en", "ru"] as const)("names the published version and keeps the next update in testing in %s", locale => {
    const news = whatsNew(locale);
    const [app, computer, next] = news.columns;
    expect(news.columns.map(column => column.key)).toEqual(["app", "computer", "next"]);
    expect(news.title).toContain(releaseAvailability.ios.version);
    expect(app.label).toContain(releaseAvailability.ios.version);
    expect(app.status).toMatch(/App Store/);
    expect(computer.label).toContain(helperRelease.version);
    expect(releaseAvailability.ios.inReview).toEqual({ version: "1.0.11", submittedOn: "2026-12-02" });
    expect(next.status).toBe(locale === "ru" ? "Версия 1.0.11 на проверке App Review" : "Version 1.0.11 in App Review");
    expect(next.label).not.toMatch(/\d+\.\d+\.\d+/);
    expect(next.items.join(" ")).not.toMatch(/\d+\.\d+\.\d+|App Review|App Store/);
    expect(next.items).toHaveLength(2);
    expect(news.mac).toContain("Mac App Store");
    expect(news.mac).toContain(`GrantTap ${releaseAvailability.mac.version} `);
    expect(news.mac).not.toMatch(/App Review|TestFlight/);
    for (const column of [app, computer]) expect(column.items).toHaveLength(4);
    expect(app.items.join(" ")).toMatch(locale === "ru" ? /60 секунд/ : /60 seconds/);
  });

  it("names the version in App Review while Apple reviews one", () => {
    const ios = releaseAvailability.ios as { inReview: { version: string; submittedOn: string } | null };
    try {
      ios.inReview = { version: "1.0.10", submittedOn: "2026-12-01" };
      expect(whatsNew("en").columns[2].status).toBe("Version 1.0.10 in App Review");
      expect(whatsNew("ru").columns[2].status).toBe("Версия 1.0.10 на проверке App Review");
    } finally { ios.inReview = { version: "1.0.11", submittedOn: "2026-12-02" }; }
  });

  it("matches the version history for the published releases and the helper", () => {
    for (const locale of ["en", "ru"] as const) {
      const bullets = versionHistory(locale).bullets!;
      const release = bullets.find(bullet => bullet.includes(`${releaseAvailability.ios.version} (`)
        && bullet.includes(locale === "ru" ? "для iPhone и iPad ·" : "for iPhone and iPad ·"))!;
      expect(release).toContain("App Store ·");
      expect(release).toContain(locale === "ru" ? "опубликована 1 декабря 2026" : "published December 1, 2026");
      const mac = bullets.find(bullet => bullet.includes(`${releaseAvailability.mac.version} (`) && bullet.includes("Mac"))!;
      expect(mac).toContain("Mac App Store");
      expect(bullets.find(bullet => bullet.startsWith("MCP "))).toContain(helperRelease.version);
      expect(versionHistory(locale).links![0].href).toContain(helperRelease.version);
    }
    expect(releaseAvailability.ios).toMatchObject({ version: "1.0.10", publishedOn: "2026-12-01", firstPublishedOn: "2026-11-13", inReview: { version: "1.0.11", submittedOn: "2026-12-02" } });
    expect(helperRelease.version).toBe("0.8.230");
    expect(releaseAvailability.mac).toMatchObject({ state: "live", version: "1.0.10", publishedOn: "2026-12-02", firstPublishedOn: "2026-11-24", inReview: null });
    expect(releaseAvailability.macLocalPurchase).toBe("live");
  });
});
