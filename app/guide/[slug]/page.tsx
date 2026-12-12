import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guideCatalog } from "../GuideContent/catalog";
import { guideContent } from "../GuideContent";
import { GuideShell } from "../GuideNavigation";
import { GuideArticle } from "../GuideReader/Article";
import { englishGuidePath } from "../GuideContent/english";
import { localizedMetadata } from "../../SearchMetadata";

export function generateStaticParams() { return guideCatalog.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const page = guideCatalog.find(item => item.slug === slug);
  if (!page) return {};
  const path = `/guide/${slug}`;
  const metadata = localizedMetadata(path, "ru", page.title, page.summary, { bilingual: false });
  const english = englishGuidePath(slug);
  return english ? { ...metadata, alternates: { canonical: path, languages: { en: english, ru: path } } } : metadata;
}

export default async function GuideChapter({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const page = guideCatalog.find(item => item.slug === slug);
  if (!page || !guideContent[slug]) notFound();
  return <GuideShell current={slug}><GuideArticle page={page} content={guideContent[slug]} /></GuideShell>;
}
