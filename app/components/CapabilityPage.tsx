import Link from "next/link";
import { EditorialArt } from "./EditorialArt";
import { ReadingGrid } from "./ReadingGrid";
import type { Locale } from "./Locale";
import { LocaleLinks, SiteFooter, SiteHeader } from "./SiteChrome";

type Fact = { title: string; text: string };
type Related = { href: string; label: string };

export function CapabilityPage({
  eyebrow,
  locale = "en",
  path,
  title,
  intro,
  art,
  status,
  facts,
  limits,
  related,
}: {
  eyebrow: string;
  locale?: Locale;
  path?: string;
  title: string;
  intro: string;
  art?: { src: string; width: number; height: number; caption: string };
  status: string;
  facts: readonly Fact[];
  limits: readonly string[];
  related: readonly Related[];
}) {
  return <main className="legal-shell capability-shell">
    <SiteHeader locale={locale} languageControl={path && <LocaleLinks locale={locale} path={path} />} />
    <article className="legal-document capability-document">
      <div className="legal-head">
        <p className="kicker">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="legal-intro">{intro}</p>
        <p className="capability-status"><strong>{locale === "ru" ? "Доступность" : "Availability"}</strong>{status}</p>
      </div>
      {art && <EditorialArt src={art.src} width={art.width} height={art.height} caption={art.caption} />}
      <ReadingGrid className="capability-reading" railClassName="capability-rail" rail={<>
        <p className="rail-label">{locale === "ru" ? "О GrantTap" : "Explore GrantTap"}</p>
        <nav className="legal-index" aria-label={locale === "ru" ? "Руководства GrantTap" : "Related GrantTap guides"}>
          {related.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
        </nav>
      </>}><div className="legal-body"><section>
        <h2>{locale === "ru" ? "Возможности" : "What works"}</h2>
        <div className="capability-grid">
          {facts.map((fact) => <article key={fact.title}>
            <h3>{fact.title}</h3>
            <p>{fact.text}</p>
          </article>)}
        </div>
      </section>
      <section>
        <h2>{locale === "ru" ? "Ограничения" : "Honest limits"}</h2>
        <ul>{limits.map((limit) => <li key={limit}>{limit}</li>)}</ul>
      </section>
      </div></ReadingGrid>
    </article>
    <SiteFooter locale={locale} />
  </main>;
}
