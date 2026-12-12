import { calendarDate, capabilityRequirements, releaseAvailability, type OfferLocale } from "../ProductOffer";
import { helperRelease } from ".";

type Column = { key: "app" | "computer" | "previous" | "next"; label: string; status: string; items: string[] };
export type WhatsNew = {
  kicker: string; title: string; text: string; columns: Column[];
  facts: string; badgeAlt: string; history: string; mac: string; macLink: string;
};
type Highlights = { lead: string; items: string[] };

const antigravity = capabilityRequirements.antigravity;
const queueEdits = capabilityRequirements.queueEditsOnComputer;

/**
 * What each App Store version brought, in the words of its App Store release notes. The
 * manifest's current and previous iPhone versions (and a version in App Review) must have an
 * entry here; a TestFlight-only build never does.
 */
export const releaseHighlights: Record<string, Record<OfferLocale, Highlights>> = {
  "1.0.12": {
    en: { lead: "see the files changed by one request or by the whole chat, and start Google Antigravity CLI tasks on a paired computer (Beta).", items: [
      "See modified files for the selected request or across the chat. GrantTap can show committed changes made through the terminal when the computer reports them.",
      "Agent conversations stay visible as chat history refreshes.",
      "Message queue status and computer management are improved.",
      `Start and continue text tasks with Google Antigravity CLI on a paired computer (Beta; the computer needs GrantTap MCP ${antigravity.mcp} or newer).`,
    ] },
    ru: { lead: "изменённые файлы видны за выбранный запрос или за весь чат, а задачи Google Antigravity CLI можно запускать на подключённом компьютере (Beta).", items: [
      "Изменённые файлы видны за выбранный запрос или за весь чат. GrantTap показывает правки, закоммиченные через терминал, когда компьютер передаёт эти данные.",
      "История дочерних агентов сохраняется при обновлении чата.",
      "Улучшены статусы очереди сообщений и управление компьютерами.",
      `Запускайте и продолжайте текстовые задачи в Google Antigravity CLI на подключённом компьютере (Beta; на компьютере нужен GrantTap MCP ${antigravity.mcp} или новее).`,
    ] },
  },
  "1.0.11": {
    en: { lead: "Usage counts the tokens of each MCP server, skill and command, and Mesh → Skills shows the Skills each computer gives every project.", items: [
      "Usage counts the tokens each MCP server, skill and command was sent and gave back: Tokens by tool shows the period’s totals and a split bar per tool.",
      "Mesh → Skills: see the Skills each computer gives every project, share one repository’s Skill with every project on that computer, write your own and choose which Skills every chat may use.",
      `Reorder and edit queued messages even after they reached the computer; this and Mesh → Skills need GrantTap MCP ${queueEdits.mcp} or newer.`,
      "Giving the chat key to your browsers no longer waits for a computer that is off, and names the ones it went without.",
    ] },
    ru: { lead: "«Использование» считает токены каждого MCP-сервера, skill и команды, а Mesh → Skills показывает Skills, которые компьютер даёт всем проектам.", items: [
      "«Использование» считает токены, которые каждый MCP-сервер, skill и команда получили и вернули: «Токены по инструментам» показывает итоги за период и полосу на каждый инструмент.",
      "Mesh → Skills: видно, какие Skills компьютер даёт всем проектам; Skill одного репозитория можно сделать общим для всех проектов этого компьютера, написать свой и выбрать, какие Skills разрешены в каждом чате.",
      `Сообщения в очереди можно переставлять и редактировать, даже когда они уже на компьютере; для этого и для Mesh → Skills нужен GrantTap MCP ${queueEdits.mcp} или новее.`,
      "Передача ключа чатов браузерам больше не ждёт выключенный компьютер и называет те, без которых ключ выдан.",
    ] },
  },
};

/** What the published helper on npm carries, from its README "What's new". */
const helperHighlights: Record<OfferLocale, string[]> = {
  en: [
    "On Windows, sign-in, updates and chats sent from the phone start Claude Code, Codex and the other agents, and the helper updates itself there.",
    "If the computer runs out of memory, disk space or process slots before an agent starts, GrantTap explains the wait and retries the launch by itself; after 30 minutes without a final answer the computer reports the delay.",
    "A hook waits 110 seconds for your decision instead of 60, and a Claude chat continued from the phone keeps the permission mode chosen on the computer.",
    "A Google Antigravity task in a repository of a Mesh Project starts instead of being refused, and a message to a chat whose folder was deleted continues in the closest folder that still exists.",
  ],
  ru: [
    "На Windows вход, обновления и чаты, отправленные с телефона, запускают Claude Code, Codex и другие агенты, а помощник обновляется там сам.",
    "Если компьютеру не хватает памяти, места на диске или слотов процессов до запуска агента, GrantTap объясняет ожидание и сам повторяет запуск; через 30 минут без итогового ответа компьютер сообщает о задержке.",
    "Hook ждёт вашего решения 110 секунд вместо 60, а чат Claude, продолженный с телефона, сохраняет режим разрешений, выбранный на компьютере.",
    "Задача Google Antigravity в репозитории проекта Mesh запускается, а не отклоняется, а сообщение в чат, чья папка удалена, продолжается в ближайшей существующей папке.",
  ],
};

/**
 * The current App Store release, the published computer helper and, beside them, the version
 * in App Review when Apple reviews one, otherwise the previous App Store release. Every item
 * comes from released notes; nothing in TestFlight is listed and no release date is promised.
 */
export function whatsNew(locale: OfferLocale): WhatsNew {
  const { ios, mac } = releaseAvailability;
  const mcp = helperRelease.version;
  const current = releaseHighlights[ios.version][locale];
  const ru = locale === "ru";
  const third: Column | null = ios.inReview
    ? { key: "next", label: ru ? "Следующее обновление для iPhone" : "Next iPhone update",
      status: ru ? `Версия ${ios.inReview.version} на проверке App Review` : `Version ${ios.inReview.version} in App Review`,
      items: releaseHighlights[ios.inReview.version]?.[locale].items ?? [] }
    : ios.previous ? { key: "previous", label: ru ? `iPhone и iPad · ${ios.previous.version}` : `iPhone and iPad · ${ios.previous.version}`,
      status: ru ? `В App Store · ${calendarDate(ios.previous.publishedOn, "ru")}` : `On the App Store · ${calendarDate(ios.previous.publishedOn, "en")}`,
      items: releaseHighlights[ios.previous.version][locale].items } : null;
  const columns: Column[] = [
    { key: "app", label: ru ? `iPhone и iPad · ${ios.version}` : `iPhone and iPad · ${ios.version}`, status: ru ? "В App Store" : "On the App Store", items: current.items },
    { key: "computer", label: `GrantTap MCP ${mcp}`, status: ru ? "В npm для компьютера" : "On npm for your computer", items: helperHighlights[locale] },
    ...(third ? [third] : []),
  ];
  if (ru) return {
    kicker: "Уже в App Store",
    title: `Что нового в GrantTap ${ios.version}`,
    text: `GrantTap для iPhone и iPad в App Store с ${calendarDate(ios.firstPublishedOn, "ru")}. Версия ${ios.version} вышла ${calendarDate(ios.publishedOn, "ru")}: ${current.lead}`,
    columns,
    facts: "Бесплатно · iOS 15 или новее · Apple Watch как дополнение",
    badgeAlt: "Загрузить в App Store",
    history: "Вся история версий",
    mac: `Mac: GrantTap ${mac.version} теперь в Mac App Store (версия вышла ${calendarDate(mac.publishedOn, "ru")}), а Mac Local покупается в нём один раз.${mac.inReview ? ` Версия ${mac.inReview.version} для Mac на проверке App Review.` : ""}`,
    macLink: "GrantTap для Mac",
  };
  return {
    kicker: "Now on the App Store",
    title: `What’s new in GrantTap ${ios.version}`,
    text: `GrantTap for iPhone and iPad has been on the App Store since ${calendarDate(ios.firstPublishedOn, "en")}. Version ${ios.version} arrived on ${calendarDate(ios.publishedOn, "en")}: ${current.lead}`,
    columns,
    facts: "Free · iOS 15 or later · Apple Watch companion",
    badgeAlt: "Download on the App Store",
    history: "See the full version history",
    mac: `Mac: GrantTap ${mac.version} is now on the Mac App Store, released on ${calendarDate(mac.publishedOn, "en")}, with Mac Local as a one-time purchase in the app.${mac.inReview ? ` Version ${mac.inReview.version} for Mac is in App Review.` : ""}`,
    macLink: "GrantTap for Mac",
  };
}
