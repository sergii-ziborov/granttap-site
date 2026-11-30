import imageSizes from "./imageSizes.json";
import type { BlogArticle } from "./articleTypes";

/** The site title template appends this to page titles. */
const brandSuffix = " · GrantTap";
const titleLimit = 70;
const descriptionLimit = 160;

/** Keeps the brand suffix only while the whole title still fits a search result. */
export function articleSearchTitle(title: string): string | { absolute: string } {
  return title.length + brandSuffix.length > titleLimit ? { absolute: title } : title;
}

/** Shortens a summary at a word boundary so search and social snippets end cleanly. */
export function searchDescription(summary: string, limit = descriptionLimit): string {
  if (summary.length <= limit) return summary;
  const cut = summary.slice(0, limit - 1);
  const sentence = cut.lastIndexOf(". ");
  if (sentence >= limit * 0.6) return cut.slice(0, sentence + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:–—-]+$/u, "") + "…";
}

/** The cover's real pixel size, recorded by scripts/blog/image-sizes.mjs. */
export function coverSize(article: BlogArticle): { width: number; height: number } | undefined {
  const size: number[] | undefined = (imageSizes as Record<string, number[]>)[article.cover];
  return size && { width: size[0], height: size[1] };
}
