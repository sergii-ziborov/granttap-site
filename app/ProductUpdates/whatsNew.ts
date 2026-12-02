import { calendarDate, releaseAvailability, type OfferLocale } from "../ProductOffer";
import { helperRelease } from ".";

type Column = { key: "app" | "computer" | "next"; label: string; status: string; items: string[] };
export type WhatsNew = {
  kicker: string; title: string; text: string; columns: Column[];
  facts: string; badgeAlt: string; history: string; mac: string; macLink: string;
};

/**
 * The current App Store release, the published computer helper and the next iPhone update.
 * Items follow the version history: the App Store column lists only what the published
 * version contains, and the next-update column names a version only as submitted to
 * App Review, never as released, and gives no release date. Without a version in App
 * Review it names none and says its items are in testing.
 */
export function whatsNew(locale: OfferLocale): WhatsNew {
  const ios = releaseAvailability.ios;
  const mac = releaseAvailability.mac;
  const mcp = helperRelease.version;
  const next = ios.inReview;
  if (locale === "ru") return {
    kicker: "Уже в App Store",
    title: `Что нового в GrantTap\u00a0${ios.version}`,
    text: `GrantTap для iPhone и iPad в App Store с ${calendarDate(ios.firstPublishedOn, "ru")}. Версия ${ios.version} вышла ${calendarDate(ios.publishedOn, "ru")}: агенту можно отправить видео, а ключ чатов для браузеров теперь всегда есть в «Устройствах».`,
    columns: [
      { key: "app", label: `iPhone и iPad · ${ios.version}`, status: "В App Store", items: [
        "Видео для агента: выберите «Фото» или «Видео» в поле ввода или снимите его камерой (до 60 секунд). Телефон уменьшает его и прикрепляет до шести кадров с их временем, чтобы Claude, Codex или Grok увидели, что в нём; длинное видео уходит своим началом, и его имя это называет.",
        "Ключ чатов для браузеров всегда есть в «Устройствах»: отсканируйте QR на granttap.com/account, и granttap.com/control сможет читать ваши чаты и отвечать в них.",
        "Сообщение, которое история чата показывает дошедшим, считается доставленным: без второго пузыря и ложного «Ответ не подтверждён».",
        "Live Activity на экране блокировки называет чаты так же, как список чатов, и считает недавние задачи.",
      ] },
      { key: "computer", label: `GrantTap MCP ${mcp}`, status: "В npm для компьютера", items: [
        "Считает токены, которые каждый MCP-сервер, инструмент, skill и команда получили и вернули, и показывает Skills компьютера каждому проекту в каждом Mesh.",
        "Держит переставленные и отредактированные сообщения очереди, которые уже на компьютере, а запуски, начатые subagent'ом Claude или скриптом, ставит под их чат.",
        "Чаты, запущенные с телефона, больше не попадают под чат, который лишь упомянул их папку, а чаты Codex снова принимают сообщения с телефона, когда приложение Codex перестало обслуживать своё старое подключение.",
        "Live map чата Codex называет его модель, а Mac app входит в аккаунт этого компьютера в один шаг по разовому допуску из QR.",
      ] },
      { key: "next", label: "Следующее обновление для iPhone", status: next ? `Версия ${next.version} на проверке App Review` : "В тестировании", items: [
        "«Использование» считает токены каждого MCP-сервера, skill и команды, а Mesh → Skills показывает Skills компьютера для всех проектов и даёт написать свой.",
        "Сообщения в очереди можно переставлять и редактировать, даже когда они уже на компьютере; передача ключа браузерам не ждёт выключенный компьютер.",
      ] },
    ],
    facts: "Бесплатно · iOS 15 или новее · Apple Watch как дополнение",
    badgeAlt: "Загрузить в App Store",
    history: "Вся история версий",
    mac: `Mac: GrantTap ${mac.version} теперь в Mac App Store (версия вышла ${calendarDate(mac.publishedOn, "ru")}), а Mac Local покупается в нём один раз.${mac.inReview ? ` Версия ${mac.inReview.version} для Mac на проверке App Review.` : ""}`,
    macLink: "GrantTap для Mac",
  };
  return {
    kicker: "Now on the App Store",
    title: `What’s new in GrantTap\u00a0${ios.version}`,
    text: `GrantTap for iPhone and iPad has been on the App Store since ${calendarDate(ios.firstPublishedOn, "en")}. Version ${ios.version} arrived on ${calendarDate(ios.publishedOn, "en")}: send a video to your agent, and give your browsers the chat key from Devices.`,
    columns: [
      { key: "app", label: `iPhone and iPad · ${ios.version}`, status: "On the App Store", items: [
        "Send a video to your agent: choose Photos or Videos in the composer, or record one with the camera (up to 60 seconds). The phone shrinks it to fit and attaches up to six frames with their times, so Claude, Codex or Grok can see what is in it; a long video goes as its start, and its name says so.",
        "Devices always shows Chat key for browsers: scan the QR at granttap.com/account to let granttap.com/control read and answer your chats.",
        "A message the chat’s history shows arrived counts as delivered: no second bubble and no false Response not confirmed.",
        "The lock-screen Live Activity names chats as the chat list does and counts recent tasks.",
      ] },
      { key: "computer", label: `GrantTap MCP ${mcp}`, status: "On npm for your computer", items: [
        "Counts the tokens each MCP server, tool, skill and command was sent and gave back, and offers a computer’s Skills to every project in every Mesh.",
        "Holds queued messages the phone reordered or edited after they reached the computer, and files runs a Claude subagent or a script started under the chat that started them.",
        "Chats the phone started no longer appear beneath a chat that only named their folder, and Codex chats take phone messages again when the Codex app no longer serves its old connection.",
        "A Codex chat’s live map names its model, and the Mac app signs in to this computer’s account in one step with the one-time grant a pairing QR carries.",
      ] },
      { key: "next", label: "Next iPhone update", status: next ? `Version ${next.version} in App Review` : "In testing", items: [
        "Usage counts the tokens each MCP server, skill and command used, and Mesh → Skills shows the Skills a computer gives every project and lets you write your own.",
        "Reorder and edit queued messages even after they reached the computer; giving the chat key to browsers no longer waits for a computer that is off.",
      ] },
    ],
    facts: "Free · iOS 15 or later · Apple Watch companion",
    badgeAlt: "Download on the App Store",
    history: "See the full version history",
    mac: `Mac: GrantTap ${mac.version} is now on the Mac App Store, released on ${calendarDate(mac.publishedOn, "en")}, with Mac Local as a one-time purchase in the app.${mac.inReview ? ` Version ${mac.inReview.version} for Mac is in App Review.` : ""}`,
    macLink: "GrantTap for Mac",
  };
}
