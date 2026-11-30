import { publishedArticles, articlePublicationDate } from "../publication";
const rfc822 = (day: string) => new Date(`${day}T00:00:00Z`).toUTCString();
const escape = (value: string) => value.replace(/[<>&"']/g, char => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[char]!);
export async function GET(request: Request) {
  const ru = new URL(request.url).searchParams.get("lang") === "ru";
  const locale = ru ? "ru" : "en";
  const suffix = ru ? "?lang=ru" : "";
  const articles = publishedArticles();
  const items = articles.map(article => {
    const url = `https://granttap.com/blog/${article.slug}${suffix}`;
    return `<item><title>${escape(article[locale].title)}</title><link>${escape(url)}</link><guid isPermaLink="true">${escape(url)}</guid><description>${escape(article[locale].summary)}</description><category>${escape(article[locale].category)}</category><pubDate>${rfc822(articlePublicationDate(article))}</pubDate><dc:date>${articlePublicationDate(article)}</dc:date></item>`;
  }).join("");
  const updated = articles.map(article => article.reviewedOn || articlePublicationDate(article)).sort().at(-1);
  const self = `https://granttap.com/blog/feed.xml${suffix}`;
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>GrantTap Journal</title><link>https://granttap.com/blog${suffix}</link><atom:link href="${escape(self)}" rel="self" type="application/rss+xml"/><description>${ru ? "Практические статьи об ИИ и coding-агентах" : "Practical AI and coding-agent guides"}</description><language>${locale}</language>${updated ? `<lastBuildDate>${rfc822(updated)}</lastBuildDate>` : ""}${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
