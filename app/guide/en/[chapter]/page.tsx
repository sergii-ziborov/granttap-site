import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "../../../components/SiteChrome";
import { localizedMetadata } from "../../../SearchMetadata";
import { englishGuide, type EnglishGuideChapter } from "../../GuideContent/english";
import { GuideReader } from "../../GuideReader";
import { parseGuide } from "../../GuideReader/markdown";

type Props = { params: Promise<{ chapter: string }> };

export function generateStaticParams() {
  return Object.keys(englishGuide).map(chapter => ({ chapter }));
}

function chapterFor(slug: string) {
  return Object.hasOwn(englishGuide, slug) ? englishGuide[slug as EnglishGuideChapter] : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { chapter } = await params;
  const content = chapterFor(chapter);
  if (!content) return {};
  const path = `/guide/en/${chapter}`;
  const metadata = localizedMetadata(path, "en", content.title, content.summary, { bilingual: false });
  return { ...metadata, alternates: { canonical: path, languages: { en: path, ru: `/guide/${chapter}` } } };
}

export default async function EnglishChapter({ params }: Props) {
  const { chapter } = await params;
  const content = chapterFor(chapter);
  if (!content) notFound();
  return <main lang="en">
    <SiteHeader locale="en" active="how" />
    <article className="guide-article section-shell">
      <header className="guide-article-head">
        <h1>{content.title}</h1><p>{content.summary}</p>
        <a href={`/guide/${chapter}`} hrefLang="ru">Русская версия</a>
      </header>
      <GuideReader sections={parseGuide(content.body)} locale="en" />
      <nav className="guide-pagination" aria-label="English guide chapters">
        {Object.entries(englishGuide).filter(([slug]) => slug !== chapter).map(([slug, entry]) =>
          <a key={slug} href={`/guide/en/${slug}`}>{entry.title}</a>)}
      </nav>
    </article>
    <SiteFooter locale="en" />
  </main>;
}
