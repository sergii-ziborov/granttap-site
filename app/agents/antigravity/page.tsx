import { localizedMetadata, pageLocale, type PublicPageProps } from "../../SearchMetadata";
import { CapabilityPage } from "../../components/CapabilityPage";
import { capabilityRequirements, requirementText } from "../../ProductOffer";

const path = "/agents/antigravity";
const meshProject = capabilityRequirements.antigravityInMeshProject.mcp;
const desktopCatalog = capabilityRequirements.antigravityDesktopCatalog.mcp;
/** Google's CLI tutorial address answers with a permanent redirect to this page. */
const installCli = "https://antigravity.google/docs/getting-started/?tab=cli";
const copy = {
  en: {
    title: "Google Antigravity in GrantTap",
    intro: "Start a Google Antigravity CLI task from GrantTap, see its visible progress and answer, and send the next text message to the same conversation on your computer.",
    status: `${requirementText("antigravity", "en")}; in a repository of a Mesh Project, GrantTap MCP ${meshProject} or later`,
    facts: [
      { title: "Prepare your computer", text: "Install Google Antigravity CLI and sign in there with agy. Install and connect GrantTap MCP on the same computer through Devices. Sign-in and model access stay with Google." },
      { title: "Start and continue a task", text: "In New task, choose Google Antigravity and a computer that advertises it. Your follow-ups use the native conversation ID from the original turn." },
      { title: "Read progress and usage", text: "GrantTap keeps the visible conversation for tasks it starts and shows token usage when Antigravity reports it." },
    ],
    limits: [
      `GrantTap MCP ${desktopCatalog} or later shows local Antigravity App and IDE conversations and marks recent reported execution as working. Open these conversations in Antigravity to reply.`,
      "Native Antigravity permissions still apply. Phone approvals and attachments are outside this integration.",
      `In a Mesh Project, Antigravity needs GrantTap MCP ${meshProject} or later: until ${meshProject} it was refused in every Mesh Project. It is still refused where GrantTap cannot enforce the Project's rules on this route: the repository's or Project's restrictions, or a policy this computer has seen the Project governed by.`,
      "Google controls models, quotas and charges. A GrantTap subscription covers the GrantTap connection.",
    ],
    related: [{ href: "/connect", label: "Connect a computer" }, { href: "/guide/providers#antigravity", label: "Provider guide (RU)" },
      { href: installCli, label: "Install Antigravity CLI" }],
  },
  ru: {
    title: "Google Antigravity в GrantTap",
    intro: "Запускайте задачи Google Antigravity CLI из GrantTap, следите за ходом и ответом, продолжайте тот же разговор текстом на своём компьютере.",
    status: `${requirementText("antigravity", "ru")}; в репозитории проекта Mesh — GrantTap MCP ${meshProject} или новее`,
    facts: [
      { title: "Подготовьте компьютер", text: "Установите Google Antigravity CLI и войдите через agy на компьютере. Установите GrantTap MCP там же и подключите компьютер в Devices. Вход и доступ к моделям остаются у Google." },
      { title: "Запустите и продолжите задачу", text: "В New task выберите Google Antigravity и компьютер, на котором он доступен. Следующее сообщение продолжит исходный разговор по его нативному ID." },
      { title: "Следите за ходом и расходом", text: "GrantTap сохраняет видимую историю запущенных через него задач и показывает токены, которые сообщил Antigravity." },
    ],
    limits: [
      `GrantTap MCP ${desktopCatalog} или новее показывает локальные разговоры Antigravity App и IDE. Статус «Работает» появляется при недавнем событии выполнения. Чтобы ответить, откройте разговор в Antigravity.`,
      "Действуют разрешения Antigravity. Подтверждения инструментов с телефона и вложения пока недоступны.",
      `В проекте Mesh Antigravity требует GrantTap MCP ${meshProject} или новее: до ${meshProject} он отклонялся в любом проекте Mesh. Он по-прежнему отклоняется там, где GrantTap не может исполнить правила проекта на этом маршруте: ограничения репозитория или проекта либо политику, под которой этот компьютер видел проект.`,
      "Модели, квоты и их стоимость определяет Google. Подписка GrantTap оплачивает связь GrantTap.",
    ],
    related: [{ href: "/connect?lang=ru", label: "Подключить компьютер" }, { href: "/guide/providers#antigravity", label: "Руководство по провайдерам" },
      { href: installCli, label: "Установка Antigravity CLI" }],
  },
} as const;

export async function generateMetadata(props: PublicPageProps) {
  const locale = await pageLocale(props);
  return localizedMetadata(path, locale, copy[locale].title, copy[locale].intro);
}

export default async function AntigravityPage(props: PublicPageProps) {
  const locale = await pageLocale(props);
  const text = copy[locale];
  return <CapabilityPage locale={locale} path={path} eyebrow={locale === "ru" ? "Интеграция" : "Provider integration"}
    title={text.title} intro={text.intro} status={text.status}
    facts={text.facts} limits={text.limits} related={text.related} />;
}
