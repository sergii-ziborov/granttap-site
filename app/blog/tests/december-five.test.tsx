import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { articles } from "../articles";
import { BlogArticleView } from "../BlogViews";
import { articleBodyWordCount } from "../longform/wordCount";
import { publishedArticles } from "../publication";
import { decemberFiveStories, videoStory, chatKeyStory } from "../stories/december2026-five";
import calendar from "../../../docs/editorial/december2026-five/calendar-validation.json";
import provenance from "../../../docs/editorial/december2026-five/image-prompts.json";
import sitemap from "../../sitemap";

const slugs = [
  "granttap-send-video-to-coding-agent-iphone",
  "granttap-chat-key-browser-end-to-end-encryption",
  "agents-md-claude-md-project-instructions",
  "coding-agent-hooks-guardrails",
  "show-coding-agent-the-bug-reproduction",
];
const locales = ["en", "ru"] as const;
type Story = (typeof decemberFiveStories)[number];
const prose = (article: Story, locale: "en" | "ru") =>
  [...article[locale].intro, ...article[locale].sections.flatMap(section => section.paragraphs)].join("\n");
const links = (text: string) => [...text.matchAll(/\]\((\/[^)\s#?]*)/g)].map(match => match[1]);

describe("November 23–December 1 journal stories", () => {
  it("fill the free odd days back from December 1, newest first, all published on December 2", () => {
    expect(decemberFiveStories.map(article => [article.date, article.slug])).toEqual([
      ["2026-12-01", slugs[0]], ["2026-11-29", slugs[1]], ["2026-11-27", slugs[2]], ["2026-11-25", slugs[3]], ["2026-11-23", slugs[4]],
    ]);
    for (const article of decemberFiveStories) {
      expect([article.publishedOn, article.reviewedOn]).toEqual(["2026-12-02", "2026-12-02"]);
      expect(articles.filter(row => row.slug === article.slug)).toHaveLength(1);
      expect(articles.filter(row => row.date === article.date)).toHaveLength(1);
    }
    const before = publishedArticles(new Date("2026-12-01T12:00:00Z")).map(article => article.slug);
    for (const slug of slugs) expect(before).not.toContain(slug);
    const published = publishedArticles(new Date("2026-12-02T12:00:00Z")).map(article => article.slug);
    expect(published[0]).toBe(slugs[0]);
    expect(published.filter(slug => slugs.includes(slug))).toEqual(slugs);
    vi.useFakeTimers();
    let urls: string[];
    try { vi.setSystemTime(new Date("2026-12-02T12:00:00Z")); urls = sitemap().map(entry => entry.url); } finally { vi.useRealTimers(); }
    for (const slug of slugs) {
      expect(urls).toContain(`https://granttap.com/blog/${slug}`);
      expect(urls).toContain(`https://granttap.com/blog/${slug}?lang=ru`);
    }
  });

  it("has at least 2,500 body words per language, recorded in the editorial calendar", () => {
    for (const article of decemberFiveStories) {
      const row = calendar.articles.find(entry => entry.slug === article.slug)!;
      expect(row.date).toBe(article.date);
      for (const locale of locales) {
        const words = articleBodyWordCount(article[locale]);
        expect(words, `${article.slug}:${locale}`).toBeGreaterThanOrEqual(2500);
        expect(row.words[locale]).toBe(words);
        expect(article[locale].sections.length).toBe(article.en.sections.length);
        expect(article[locale].sections.length).toBeGreaterThanOrEqual(7);
        expect(article[locale].sources!.length).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it("links guide chapters, other journal stories and product pages that exist, the same in both languages", () => {
    const journal = new Set(articles.map(article => article.slug));
    for (const article of decemberFiveStories) for (const locale of locales) {
      const targets = links(prose(article, locale));
      expect(targets.filter(path => path.startsWith("/guide/")).length, `${article.slug}:${locale}`).toBeGreaterThanOrEqual(2);
      const stories = targets.filter(path => path.startsWith("/blog/")).map(path => path.slice("/blog/".length));
      expect(new Set(stories).size, `${article.slug}:${locale}`).toBeGreaterThanOrEqual(3);
      for (const slug of stories) expect(journal.has(slug), `${article.slug}:${locale} → ${slug}`).toBe(true);
      expect(stories.some(slug => slugs.includes(slug) && slug !== article.slug), `${article.slug}:${locale}`).toBe(true);
      expect(targets.filter(path => !path.startsWith("/guide/") && !path.startsWith("/blog/")).length).toBeGreaterThanOrEqual(2);
    }
    for (const article of decemberFiveStories) {
      expect(new Set(links(prose(article, "ru")).filter(path => path.startsWith("/blog/"))))
        .toEqual(new Set(links(prose(article, "en")).filter(path => path.startsWith("/blog/"))));
    }
  });

  it("keeps titles and descriptions within search-result lengths and unique across the journal", () => {
    for (const article of decemberFiveStories) for (const locale of locales) {
      expect(article[locale].title.length, article.slug).toBeLessThanOrEqual(66);
      expect(article[locale].summary.length, article.slug).toBeGreaterThanOrEqual(110);
      expect(article[locale].summary.length, article.slug).toBeLessThanOrEqual(160);
      expect(articles.filter(other => other[locale].title === article[locale].title)).toHaveLength(1);
    }
  });

  it("describes GrantTap as of December 2 and never presents 1.0.11 or TestFlight features as released", () => {
    for (const article of [videoStory, chatKeyStory]) {
      for (const locale of locales) {
        const text = prose(article, locale);
        expect(text).toContain("1.0.10");
        expect(text).not.toMatch(/1\.0\.11[^.]*(is|now) (available|on the App Store)|1\.0\.11[^.]*(уже )?в App Store/);
      }
    }
    for (const article of decemberFiveStories) {
      const text = prose(article, "en") + prose(article, "ru");
      expect(text).not.toMatch(/restart a hung|move a chat to another Mesh|перенести чат в другой Mesh/i);
      expect(text).not.toMatch(/\$\{|`/);
    }
    expect(prose(chatKeyStory, "en")).toMatch(/hacked|compromised/);
  });

  it("ships fifteen distinct Codex-generated 16:9 WebP illustrations whose bytes match their provenance", () => {
    const paths = decemberFiveStories.flatMap(article => [article.cover, article.inlineIllustration!, article.additionalIllustration!]);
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

  it.each(decemberFiveStories.flatMap(article => locales.map(locale => ({ article, locale }))))(
    "$article.slug labels its illustrations and links related reading in $locale", ({ article, locale }) => {
      const view = render(<BlogArticleView article={article} articles={articles} locale={locale} />);
      const label = locale === "en" ? "AI-generated conceptual illustration" : "Сгенерированная концептуальная иллюстрация";
      expect(screen.getByRole("img", { name: article[locale].coverAlt })).toBeTruthy();
      expect(screen.getByRole("img", { name: article[locale].illustrationCaption })).toBeTruthy();
      expect(screen.getByRole("img", { name: article[locale].additionalIllustrationCaption })).toBeTruthy();
      expect(article[locale].illustrationCaption).toContain(label);
      expect(article[locale].additionalIllustrationCaption).toContain(label);
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      const related = within(screen.getByRole("region", { name: locale === "en" ? "Related reading" : "Читайте также" })).getAllByRole("link");
      expect(related).toHaveLength(3);
      expect(related.some(link => slugs.some(slug => link.getAttribute("href")?.includes(slug)))).toBe(true);
      view.unmount();
    });
});
