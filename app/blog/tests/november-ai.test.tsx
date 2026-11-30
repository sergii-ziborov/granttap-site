import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { articles } from "../articles";
import { BlogArticleView } from "../BlogViews";
import { articleBodyWordCount } from "../longform/wordCount";
import { publishedArticles } from "../publication";
import { novemberAiStories, granttapStory } from "../stories/november2026-ai";
import calendar from "../../../docs/editorial/november2026-ai/calendar-validation.json";
import provenance from "../../../docs/editorial/november2026-ai/image-prompts.json";
import sitemap from "../../sitemap";

const slugs = [
  "granttap-1-0-8-phone-control-coding-agents",
  "coding-agent-permission-modes-per-chat",
  "coding-agent-context-compaction-long-chats",
  "coding-agent-token-spend-usage-limits",
  "code-maps-static-analysis-for-coding-agents",
];
const locales = ["en", "ru"] as const;
const prose = (article: (typeof novemberAiStories)[number], locale: "en" | "ru") =>
  [...article[locale].intro, ...article[locale].sections.flatMap(section => section.paragraphs)].join("\n");
const plain = (value: string) => value.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

describe("November 22–30 AI agent stories", () => {
  it("are dated every second day back from November 30, newest first, all published on the 30th", () => {
    expect(novemberAiStories.map(article => [article.date, article.slug])).toEqual([
      ["2026-11-30", slugs[0]], ["2026-11-28", slugs[1]], ["2026-11-26", slugs[2]], ["2026-11-24", slugs[3]], ["2026-11-22", slugs[4]],
    ]);
    for (const article of novemberAiStories) {
      expect([article.publishedOn, article.reviewedOn]).toEqual(["2026-11-30", "2026-11-30"]);
      expect(articles.filter(row => row.slug === article.slug)).toHaveLength(1);
    }
    expect(publishedArticles(new Date("2026-11-29T12:00:00Z")).map(article => article.slug)).not.toContain(slugs[4]);
    expect(publishedArticles(new Date("2026-11-30T12:00:00Z")).slice(0, 5).map(article => article.slug)).toEqual(slugs);
    vi.useFakeTimers();
    let urls: string[];
    try { vi.setSystemTime(new Date("2026-11-30T12:00:00Z")); urls = sitemap().map(entry => entry.url); } finally { vi.useRealTimers(); }
    for (const slug of slugs) {
      expect(urls).toContain(`https://granttap.com/blog/${slug}`);
      expect(urls).toContain(`https://granttap.com/blog/${slug}?lang=ru`);
    }
  });

  it("has at least 2500 body characters per language, recorded in the editorial calendar", () => {
    for (const article of novemberAiStories) {
      const row = calendar.articles.find(entry => entry.slug === article.slug)!;
      expect(row.date).toBe(article.date);
      for (const locale of locales) {
        const characters = plain(prose(article, locale)).length;
        expect(characters, `${article.slug}:${locale}`).toBeGreaterThanOrEqual(2500);
        expect(row.characters[locale]).toBe(characters);
        expect(row.words[locale]).toBe(articleBodyWordCount(article[locale]));
        expect(article[locale].sections.length).toBe(article.en.sections.length);
        expect(article[locale].sources!.length).toBeGreaterThanOrEqual(4);
        expect(prose(article, locale)).toMatch(/\]\(\/guide\//);
      }
    }
  });

  it("keeps titles and descriptions within search-result lengths and unique across the journal", () => {
    for (const article of novemberAiStories) for (const locale of locales) {
      expect(article[locale].title.length, article.slug).toBeLessThanOrEqual(66);
      expect(article[locale].summary.length, article.slug).toBeGreaterThanOrEqual(110);
      expect(article[locale].summary.length, article.slug).toBeLessThanOrEqual(160);
      expect(articles.filter(other => other[locale].title === article[locale].title)).toHaveLength(1);
    }
  });

  it("states GrantTap versions and availability as of November 30, notes 1.0.9's release and keeps testing features unreleased", () => {
    const en = prose(granttapStory, "en"), ru = prose(granttapStory, "ru");
    for (const fact of ["Version 1.0.8 was published on November 28, 2026", "Update, November 30, 2026: Apple approved 1.0.9 the same day, and it has been on the App Store since November 30", "so QR sign-in is no longer in testing", "version 1.0.7", "0.8.218", "0.8.215 or newer", "Engine 0.1.10 with Weavatrix 2.17.18", "0.8.216 or newer", "TestFlight testing and not on the App Store yet", "$4.99", "$7.99", "$13.99", "$39.99", "7-day free trial"]) {
      expect(en).toContain(fact);
    }
    for (const fact of ["Версия 1.0.8 опубликована 28 ноября 2026 года", "Дополнение от 30 ноября 2026 года: Apple одобрила 1.0.9 в тот же день, и она в App Store с 30 ноября", "вход по QR больше не в тестировании", "0.8.218", "Engine 0.1.10 с Weavatrix 2.17.18", "ещё не вышла в App Store", "$4,99"]) {
      expect(ru).toContain(fact);
    }
    expect(en).toContain("if granttap.com is ever hacked, your conversations with your coding agents could be read without encryption");
    expect(ru).toContain("если granttap.com когда-нибудь взломают, ваши разговоры с агентами могут прочитать без шифрования");
    expect(en).not.toMatch(/1\.0\.9[^.]*is in review|update the app to 1\.0\.8/);
    expect(ru).not.toMatch(/1\.0\.9[^.]*находится на проверке|обновите приложение до 1\.0\.8/);
    for (const article of novemberAiStories) {
      const text = prose(article, "en") + prose(article, "ru");
      expect(text).not.toMatch(/video .{0,40}(is|now) available|1\.0\.10/);
      expect(text).not.toMatch(/until Apple approves|пока Apple (её )?не одобри/);
    }
  });

  it("ships fifteen distinct Codex-generated 16:9 WebP illustrations whose bytes match their provenance", () => {
    const paths = novemberAiStories.flatMap(article => [article.cover, article.inlineIllustration!, article.additionalIllustration!]);
    expect(new Set(paths).size).toBe(15);
    expect(provenance.mode).toBe("Codex built-in image generation");
    expect(provenance.images).toHaveLength(15);
    expect(new Set(provenance.images.map(image => image.originalSha256)).size).toBe(15);
    for (const path of paths) {
      const image = provenance.images.find(row => row.destination === "public" + path)!;
      expect(image, path).toBeDefined();
      expect(image.prompt).toMatch(/^Use your built-in image generation tool to create/);
      expect(image.prompt).toContain(image.subject);
      expect(image.prompt).toMatch(/no text, no letters/);
      expect(image.width / image.height).toBeCloseTo(16 / 9, 2);
      const bytes = readFileSync("public" + path);
      expect(bytes.toString("latin1", 8, 12)).toBe("WEBP");
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(image.webpSha256);
    }
  });

  it.each(novemberAiStories.flatMap(article => locales.map(locale => ({ article, locale }))))(
    "$article.slug labels its illustrations and links related reading in $locale", ({ article, locale }) => {
      const view = render(<BlogArticleView article={article} articles={articles} locale={locale} />);
      const label = locale === "en" ? "AI-generated conceptual illustration" : "Сгенерированная концептуальная иллюстрация";
      expect(screen.getByRole("img", { name: article[locale].coverAlt })).toBeTruthy();
      expect(screen.getByRole("img", { name: article[locale].illustrationCaption })).toBeTruthy();
      expect(screen.getByRole("img", { name: article[locale].additionalIllustrationCaption })).toBeTruthy();
      expect(article[locale].illustrationCaption).toContain(label);
      expect(article[locale].additionalIllustrationCaption).toContain(label);
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      expect(within(screen.getByRole("region", { name: locale === "en" ? "Related reading" : "Читайте также" })).getAllByRole("link")).toHaveLength(3);
      view.unmount();
    });
});
