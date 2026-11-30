import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { articles } from "../articles";
import { generateMetadata } from "../[slug]/page";
import { GET as feed } from "../feed.xml/route";
import { articleSearchTitle, coverSize, searchDescription } from "../seo";
import imageSizes from "../imageSizes.json";

describe("journal search metadata", () => {
  it("records the real size of every article cover", () => {
    for (const article of articles) {
      const size = coverSize(article);
      expect(size, article.cover).toBeDefined();
      const bytes = readFileSync("public" + article.cover);
      expect(bytes.toString("latin1", 8, 12), article.cover).toBe("WEBP");
    }
    expect(Object.keys(imageSizes).length).toBeGreaterThanOrEqual(articles.length);
  });

  it("drops the brand suffix only when a title would no longer fit a search result", () => {
    expect(articleSearchTitle("Messages that wait for the computer")).toBe("Messages that wait for the computer");
    const long = "Database migrations with an agent: rehearse the transition and recovery";
    expect(articleSearchTitle(long)).toEqual({ absolute: long });
  });

  it("keeps every article description within 160 characters, ending on a word", () => {
    for (const article of articles) for (const locale of ["en", "ru"] as const) {
      const text = searchDescription(article[locale].summary);
      expect(text.length, article.slug).toBeLessThanOrEqual(160);
      if (text !== article[locale].summary) expect(article[locale].summary.startsWith(text.replace(/…$/u, "")), article.slug).toBe(true);
    }
  });

  it("declares the cover's actual dimensions and alt text on social cards", async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-11-30T12:00:00Z"));
      const article = articles.find(row => row.slug === "granttap-1-0-8-phone-control-coding-agents")!;
      const metadata = await generateMetadata({ params: Promise.resolve({ slug: article.slug }), searchParams: Promise.resolve({ lang: "ru" }) });
      expect(metadata.title).toEqual({ absolute: article.ru.title });
      expect(metadata.alternates).toMatchObject({ canonical: `/blog/${article.slug}?lang=ru`, languages: { en: `/blog/${article.slug}`, ru: `/blog/${article.slug}?lang=ru`, "x-default": `/blog/${article.slug}` } });
      expect(metadata.openGraph?.images).toEqual([{ url: article.cover, width: 1280, height: 720, alt: article.ru.coverAlt }]);
      expect(metadata.twitter?.images).toEqual([{ url: article.cover, width: 1280, height: 720, alt: article.ru.coverAlt }]);
    } finally { vi.useRealTimers(); }
  });

  it("gives RSS readers a self link, RFC 822 dates and a build date", async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-11-30T12:00:00Z"));
      const xml = await (await feed(new Request("https://granttap.com/blog/feed.xml?lang=ru"))).text();
      expect(xml).toContain('<atom:link href="https://granttap.com/blog/feed.xml?lang=ru" rel="self" type="application/rss+xml"/>');
      expect(xml).toContain("<lastBuildDate>Mon, 30 Nov 2026 00:00:00 GMT</lastBuildDate>");
      expect(xml).toContain("<pubDate>Mon, 30 Nov 2026 00:00:00 GMT</pubDate><dc:date>2026-11-30</dc:date>");
    } finally { vi.useRealTimers(); }
  });
});
