import Image from "next/image";
import Link from "next/link";
import type { HomeCopy } from "../homeCopy";
import { CaptureGallery } from "./CaptureGallery";
import { DesktopShowcase } from "./DesktopShowcase";
import type { Locale } from "./Locale";
import { MeshExplainer } from "./MeshExplainer";
import { ProductImage } from "./ProductImage";
import { ReleaseNews } from "./ReleaseNews";
import { LocaleLinks, SiteFooter, SiteHeader } from "./SiteChrome";
import { installationAction, localizedProductPath, releaseAvailability } from "../ProductOffer";
import { whatsNew } from "../ProductUpdates/whatsNew";
import { NewYearGarland, NewYearGreeting } from "../Season";

type Props = { locale: Locale; t: HomeCopy };
export function HomeView({ locale, t }: Props) {
  return <main lang={locale} className="home-page">
    <NewYearGarland />
    <SiteHeader locale={locale} active="product" languageControl={<LocaleLinks locale={locale} path="/" />} />
    <Hero t={t} locale={locale} />
    <Providers t={t} locale={locale} />
    <ReleaseNews locale={locale} />
    <Product t={t} />
    <Share t={t} />
    <How t={t} />
    <DesktopShowcase t={t} />
    <CaptureGallery t={t} />
    <Security t={t} />
    <Install t={t} />
    <Pricing t={t} locale={locale} />
    <BlogTeaser locale={locale} />
    <SiteFooter locale={locale} />
  </main>;
}

function Hero({ t, locale }: Props) {
  return <section className="hero section-shell" id="top">
    <div className="hero-copy"><NewYearGreeting locale={locale} /><div className="eyebrow"><span className="status-dot" />{t.eyebrow}</div><h1>{t.heroTitle}<span>{t.heroAccent}</span></h1><p className="hero-lede">{t.hero}</p><div className="hero-actions"><a className="button button-primary" href={installationAction(locale).href}>{installationAction(locale).label}</a><a className="button button-secondary" href="#product">{t.productAction} ↓</a></div>{releaseAvailability.ios.storeURL && <p className="hero-release">{t.heroRelease} · <a href="#whats-new">{t.heroReleaseLink} ↓</a></p>}<ul className="hero-notes">{t.proofs.map(item => <li key={item}><b>✓</b> {item}</li>)}</ul></div>
    <div className="hero-product" aria-label="GrantTap on iPhone and Apple Watch"><div className="phone-shell"><div className="phone-speaker" /><div className="phone-screen-stack"><ProductImage name="iphone-command-center" alt="GrantTap Now on iPhone" priority /></div></div><div className="watch-shell"><div className="watch-crown" /><div className="watch-screen-stack"><ProductImage name="apple-watch-approval" alt="GrantTap approval on Apple Watch" /></div></div></div>
  </section>;
}

function Providers({ t, locale }: Props) {
  const providers = [["claude", "Claude Code", "/agents/claude-code"], ["codex", "Codex", "/agents/codex"], ["cursor", t.cursor, "/agents/cursor"], ["grok", t.grok, "/agents/grok-build"], ["antigravity", t.antigravity, "/agents/antigravity"]];
  return <section className="trust-strip" aria-label="Supported providers"><p>{t.providers}</p><div>{providers.map(([id, label, href]) => <a href={localizedProductPath(href, locale)} className={`provider-badge ${id}`} key={id}><Image className="tool-mark" src={`/providers/${id}.png?v=20260820-2`} alt="" width={192} height={192} unoptimized /><strong>{label}</strong></a>)}<span className="provider-note">{t.additional}</span></div></section>;
}

function Product({ t }: Pick<Props, "t">) {
  const labels = ["DECIDE", "SEE", "USAGE", "POLICY"];
  return <section className="controls-section section-shell" id="product">
    <Heading kicker={t.productKicker} title={t.productTitle} text={t.productText} />
    <div className="controls-grid">{t.scenarios.map(([title, description], index) =>
      <article className="control-card" id={index === 2 ? "usage" : undefined} key={title}>
        <div className="control-icon"><span>{labels[index]}</span><b>{String(index + 1).padStart(2, "0")}</b></div>
        <h3>{title}</h3><p>{description}</p>
      </article>)}</div>
    <MeshExplainer t={t} />
    <div className="mesh-panel">
      <div className="mesh-copy">
        <p className="kicker">{t.meshKicker}</p>
        <h2>{t.meshQuestions[0][0]}</h2>
        <p>{t.meshQuestions[0][1]}</p>
        <div className="mesh-route" aria-label="Task handoff"><span>Claude · MacBook</span><b>→</b><span>Codex · Workstation</span></div>
      </div>
      <div className="mesh-questions">{t.meshQuestions.slice(1).map(([title, description], index) =>
        <article key={title}><span>0{index + 2}</span><div><strong>{title}</strong><p>{description}</p></div></article>)}</div>
    </div>
  </section>;
}

function Share({ t }: Pick<Props, "t">) {
  return <section className="share-section section-shell" id="share">
    <Heading kicker={t.shareKicker} title={t.shareTitle} text={t.shareText} />
    <div className="share-grid">{t.shareFacts.map(([title, text], index) => <article className="share-card" key={title}><span className="share-step">0{index + 1}</span><div><strong>{title}</strong><p>{text}</p></div></article>)}</div>
  </section>;
}

function How({ t }: Pick<Props, "t">) {
  return <section className="section-shell workflow" id="how"><Heading kicker={t.howKicker} title={t.howTitle} /><div className="workflow-grid">{t.steps.map(([title, text], index) => <article className="step-card" key={title}><span className="step-number">0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>;
}

function Security({ t }: Pick<Props, "t">) {
  return <section className="security-section" id="security"><div className="section-shell security-inner"><div className="security-copy"><p className="kicker">{t.securityKicker}</p><h2>{t.securityTitle}</h2><p>{t.securityText}</p></div><div className="security-facts">{t.securityFacts.map(([title, text]) => <article key={title}><strong>{title}</strong><p>{text}</p></article>)}</div></div></section>;
}

function Install({ t }: Pick<Props, "t">) {
  const cards = [
    ["Codex", "codex plugin marketplace add sergii-ziborov/granttap-mcp\ncodex plugin add granttap@granttap"],
    ["Claude Code", "claude plugin marketplace add sergii-ziborov/granttap-mcp\nclaude plugin install granttap@granttap"],
    ["Cursor", "Install GrantTap from Cursor Marketplace\nnpm install -g granttap-mcp\ngranttap setup"],
    ["GrantTap CLI", "npm install -g granttap-mcp\ngranttap setup"],
  ];
  return <section className="install-section section-shell" id="install"><Heading kicker={t.installKicker} title={t.installTitle} text={t.installText} /><div className="install-grid">{cards.map(([name, command]) => <article className="install-card" key={name}><strong>{name}</strong><pre><code>{command}</code></pre></article>)}</div><div className="trust-links"><a href="https://github.com/sergii-ziborov/granttap-mcp">{t.source} ↗</a><a href="https://www.npmjs.com/package/granttap-mcp">{t.npm} ↗</a><a href="https://github.com/sergii-ziborov/granttap-relay">{t.relay} ↗</a></div></section>;
}

function Pricing({ t, locale }: Props) {
  const action = installationAction(locale);
  const live = Boolean(releaseAvailability.ios.storeURL);
  return <><section className="pricing-preview section-shell" id="pricing"><div><p className="kicker">{t.pricingKicker}</p><h2>{t.pricingTitle}</h2><p>{t.pricingText}</p><a className="button button-secondary" href={localizedProductPath("/pricing", locale)}>{t.pricingAction}</a></div></section><section className="availability section-shell" id="availability"><div className="availability-card release-card"><Image src="/app-icon.png" alt="" width={1024} height={1024} unoptimized /><div><p className="kicker">{t.releaseKicker}</p><h2>{live ? t.releaseLiveTitle : t.releaseTitle}</h2><p className="release-copy">{live ? t.releaseLiveText : t.releaseText}</p>{live && <p className="release-mac">{whatsNew(locale).mac} <a href={localizedProductPath("/mac", locale)}>{whatsNew(locale).macLink} →</a></p>}</div><a className="availability-pill" href={action.href}>{action.label}</a></div></section></>;
}

function BlogTeaser({ locale }: { locale: Locale }) {
  const items = locale === "ru"
    ? [["GrantTap 1.0.2 в App Store: что нового на телефоне и на компьютере", "granttap-1-0-2-app-store-whats-new"], ["Агент изменил файл, а приложение старое: проверьте checkout", "granttap-agent-wrong-checkout-worktree"], ["MCP, skills и hooks: что выбрать", "granttap-mcp-skills-hooks-practical-guide"]]
    : [["GrantTap 1.0.2 is on the App Store: what’s new on your phone and your computer", "granttap-1-0-2-app-store-whats-new"], ["The agent changed the file. Why is the app still old?", "granttap-agent-wrong-checkout-worktree"], ["MCP, skills and hooks: choose the right extension", "granttap-mcp-skills-hooks-practical-guide"]];
  return <section className="section-shell home-blog" aria-label={locale === "ru" ? "Блог GrantTap" : "GrantTap Journal"}>
    <p className="kicker">GrantTap Journal</p>
    <h2>{locale === "ru" ? "Идеи и практика управления агентами." : "The thinking and practice behind agent control."}</h2>
    <div>{items.map(([title, slug]) => <Link href={`/blog/${slug}${locale === "ru" ? "?lang=ru" : ""}`} prefetch={false} key={slug}>{title}<span>↗</span></Link>)}</div>
    <Link className="home-blog-all" href={locale === "ru" ? "/blog?lang=ru" : "/blog"} prefetch={false}>{locale === "ru" ? "Все статьи →" : "All stories →"}</Link>
  </section>;
}

function Heading({ kicker, title, text }: { kicker: string; title: string; text?: string }) {
  return <div className="section-heading"><p className="kicker">{kicker}</p><h2>{title}</h2>{text && <p>{text}</p>}</div>;
}
