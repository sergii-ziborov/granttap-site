// @vitest-environment node
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { articles } from "../articles";
import { articleBodyWordCount } from "../longform/wordCount";
import { publishedArticles } from "../publication";
import { relatedArticles } from "../related";
import { guideCatalog } from "../../guide/GuideContent/catalog";
import antigravity from "../../../docs/editorial/december2026-thirty/images/antigravity.json";
import lostphone from "../../../docs/editorial/december2026-thirty/images/lostphone.json";
import notify from "../../../docs/editorial/december2026-thirty/images/notify.json";
import watch from "../../../docs/editorial/december2026-thirty/images/watch.json";
import windows from "../../../docs/editorial/december2026-thirty/images/windows.json";
import approve from "../../../docs/editorial/december2026-thirty/images/approve.json";
import ebusy from "../../../docs/editorial/december2026-thirty/images/ebusy.json";
import recover from "../../../docs/editorial/december2026-thirty/images/recover.json";
import relay from "../../../docs/editorial/december2026-thirty/images/relay.json";
import remote from "../../../docs/editorial/december2026-thirty/images/remote.json";
import { decemberThirtyFirstBatch, decemberThirtySecondBatch } from "../stories/december2026-thirty";

const images = [...antigravity, ...lostphone, ...notify, ...watch, ...windows,
  ...approve, ...ebusy, ...recover, ...relay, ...remote];
const slugs = [...new Set(images.map(image => image.article))];
const stories = articles.filter(article => slugs.includes(article.slug));
const locales = ["en", "ru"] as const;
const allSlugs = new Set(articles.map(article => article.slug));
const guidePaths = new Set(guideCatalog.map(page => `/guide/${page.slug}`));

it("publishes ten bilingual stories in two releases without reusing existing editorial slots", () => {
  expect(stories).toHaveLength(10);
  for (const batch of [decemberThirtyFirstBatch, decemberThirtySecondBatch]) {
    expect(batch).toHaveLength(5);
    expect(new Set(batch.map(article => article.publishedOn)).size).toBe(1);
  }
  expect(decemberThirtyFirstBatch[0].publishedOn).not.toBe(decemberThirtySecondBatch[0].publishedOn);
  for (const article of stories) {
    expect(articles.filter(other => other.date === article.date)).toEqual([article]);
    expect(article.publishedOn).toBeDefined();
    const noon = new Date(`${article.publishedOn}T12:00:00Z`);
    expect(publishedArticles(new Date(noon.getTime() - 86_400_000))).not.toContain(article);
    expect(publishedArticles(noon)).toContain(article);
    expect(articles.some(other => !slugs.includes(other.slug)
      && relatedArticles(other, articles).includes(article))).toBe(true);
  }
});

it("keeps the full editorial text and matching links in both languages", () => {
  expect(stories).toHaveLength(10);
  for (const article of stories) {
    const localizedLinks = locales.map(locale => {
      const copy = article[locale];
      expect(articleBodyWordCount(copy), `${article.slug}:${locale}`).toBeGreaterThanOrEqual(2500);
      expect(copy.sections.length).toBeGreaterThanOrEqual(7);
      expect(copy.title.length).toBeLessThanOrEqual(66);
      expect(copy.summary.length).toBeGreaterThanOrEqual(110);
      expect(copy.summary.length).toBeLessThanOrEqual(160);
      expect(copy.sources?.length).toBeGreaterThanOrEqual(5);
      const text = [...copy.intro, ...copy.sections.flatMap(section => section.paragraphs)].join("\n");
      const paths = [...new Set([...text.matchAll(/\]\((\/[^)\s#?]*)/g)].map(match => match[1]))];
      const blogs = paths.filter(path => path.startsWith("/blog/")).map(path => path.slice(6)).sort();
      const guides = paths.filter(path => path.startsWith("/guide/"));
      expect(blogs.length).toBeGreaterThanOrEqual(3);
      expect(guides.length).toBeGreaterThanOrEqual(2);
      for (const slug of blogs) expect(allSlugs.has(slug), slug).toBe(true);
      for (const href of guides) expect(guidePaths.has(href), href).toBe(true);
      return blogs;
    });
    expect(localizedLinks[0]).toEqual(localizedLinks[1]);
  }
});

it("ships thirty distinct generated illustrations with matching WebP hashes", () => {
  expect(stories).toHaveLength(10);
  expect(new Set(images.map(image => image.originalSha256)).size).toBe(30);
  for (const article of stories) {
    const paths = [article.cover, article.inlineIllustration, article.additionalIllustration];
    const provenance = images.filter(image => image.article === article.slug);
    expect(provenance.map(image => image.destination).sort()).toEqual(paths.map(path => "public" + path).sort());
    for (const image of provenance) {
      const bytes = readFileSync(image.destination);
      expect(bytes.toString("latin1", 8, 12)).toBe("WEBP");
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(image.webpSha256);
    }
  }
});
