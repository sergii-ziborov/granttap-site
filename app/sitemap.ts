import type { MetadataRoute } from "next";
import { publishedArticles, articlePublicationDate } from "./blog/publication";
import { englishGuidePath } from "./guide/GuideContent/english";
import { guideCatalog } from "./guide/GuideContent/catalog";
import { guideChapterUpdates, guideOverviewUpdated } from "./guide/GuideContent/revisions";
import { englishOnlyPublicRoutes } from "./SearchMetadata/routeLanguages";
import { publicPageCopy } from "./SearchMetadata/pages";
import { siteOrigin } from "./SearchMetadata";

export const dynamic = "force-dynamic";
function translated(path: string, updated: string, priority = .7): MetadataRoute.Sitemap {
  const languages = { en: siteOrigin + path, ru: `${siteOrigin}${path}?lang=ru`, "x-default": siteOrigin + path };
  return ["", "?lang=ru"].map(query => ({ url: siteOrigin + path + query,
    lastModified: updated, changeFrequency: "monthly", priority, alternates: { languages } }));
}
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = publishedArticles();
  const latest = articles.reduce((day, article) => [day, article.reviewedOn || articlePublicationDate(article)].sort().at(-1)!, "2026-11-05");
  return [
    ...Object.entries(publicPageCopy).flatMap(([path, page]) => translated(path, page.updated, path === "/" ? 1 : .7)),
    ...translated("/agents/antigravity", "2026-12-05"),
    ...translated("/mac", "2026-11-16"), ...translated("/blog", latest, .8),
    ...englishOnlyPublicRoutes.map(path => ({ url: `${siteOrigin}${path}`, lastModified: "2026-11-05", changeFrequency: "monthly" as const, priority: .7 })),
    { url: `${siteOrigin}/guide`, lastModified: guideOverviewUpdated, changeFrequency: "monthly", priority: .8 },
    ...guideCatalog.flatMap(({ slug }) => {
      const ru = `${siteOrigin}/guide/${slug}`;
      const path = englishGuidePath(slug);
      const en = path ? siteOrigin + path : undefined;
      const alternates = { languages: { ru, ...(en ? { en } : {}) } };
      return [{ url: ru, lastModified: guideChapterUpdates[slug], changeFrequency: "monthly" as const, priority: .8, alternates },
        ...(en ? [{ url: en, lastModified: "2026-12-12", changeFrequency: "monthly" as const, priority: .8, alternates }] : [])];
    }),
    ...articles.flatMap(article => translated(`/blog/${article.slug}`, article.reviewedOn || articlePublicationDate(article))),
  ];
}
