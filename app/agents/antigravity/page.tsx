import { localizedMetadata, pageLocale, type PublicPageProps } from "../../SearchMetadata";
import { CapabilityPage } from "../../components/CapabilityPage";

const path = "/agents/antigravity";
const copy = {
  en: {
    title: "Google Antigravity in GrantTap",
    intro: "Start a Google Antigravity CLI task from GrantTap, see its visible progress and answer, and send the next text message to the same conversation on your computer.",
    status: "Beta · requires GrantTap 1.0.12 (353) or later on iPhone or iPad and GrantTap MCP 0.8.234 or later",
    facts: [
      { title: "Prepare your computer", text: "Install Google Antigravity CLI and sign in there with agy. Install and connect GrantTap MCP on the same computer through Devices. Sign-in and model access stay with Google." },
      { title: "Start and continue a task", text: "In New task, choose Google Antigravity and a computer that advertises it. Your follow-ups use the native conversation ID from the original turn." },
      { title: "Read progress and usage", text: "GrantTap keeps the visible conversation for tasks it starts and shows token usage when Antigravity reports it." },
    ],
    limits: [
      "This Beta uses the installed agy CLI for text turns. Existing desktop and IDE conversations are outside its catalog.",
      "Native Antigravity permissions still apply. Phone approvals, attachments and governed workspaces that need GrantTap enforcement are outside this integration.",
      "Google controls models, quotas and charges. A GrantTap subscription covers the GrantTap connection.",
    ],
    related: [{ href: "/connect", label: "Connect a computer" }, { href: "/guide/providers#antigravity", label: "Provider guide (RU)" },
      { href: "https://antigravity.google/docs/cli/tutorial/", label: "Install Antigravity CLI" }],
  },
  ru: {
    title: "Google Antigravity в GrantTap",
    intro: "Запускайте задачи Google Antigravity CLI из GrantTap, следите за ходом и ответом, продолжайте тот же разговор текстом на своём компьютере.",
    status: "Beta · нужны GrantTap 1.0.12 (353) или новее на iPhone или iPad и GrantTap MCP 0.8.234 или новее",
    facts: [
      { title: "Подготовьте компьютер", text: "Установите Google Antigravity CLI и войдите через agy на компьютере. Установите GrantTap MCP там же и подключите компьютер в Devices. Вход и доступ к моделям остаются у Google." },
      { title: "Запустите и продолжите задачу", text: "В New task выберите Google Antigravity и компьютер, на котором он доступен. Следующее сообщение продолжит исходный разговор по его нативному ID." },
      { title: "Следите за ходом и расходом", text: "GrantTap сохраняет видимую историю запущенных через него задач и показывает токены, которые сообщил Antigravity." },
    ],
    limits: [
      "Beta использует установленный agy для текстовых ходов. Уже открытые разговоры приложения Antigravity и IDE остаются вне каталога.",
      "Действуют разрешения Antigravity. Подтверждения инструментов с телефона, вложения и проекты, где требуется исполнение правил GrantTap, пока недоступны.",
      "Модели, квоты и их стоимость определяет Google. Подписка GrantTap оплачивает связь GrantTap.",
    ],
    related: [{ href: "/connect?lang=ru", label: "Подключить компьютер" }, { href: "/guide/providers#antigravity", label: "Руководство по провайдерам" },
      { href: "https://antigravity.google/docs/cli/tutorial/", label: "Установка Antigravity CLI" }],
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
