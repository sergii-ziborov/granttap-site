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
    text: `GrantTap для iPhone и iPad в App Store с ${calendarDate(ios.firstPublishedOn, "ru")}. Версия ${ios.version} вышла ${calendarDate(ios.publishedOn, "ru")}: режим одобрения остаётся таким, как вы его выбрали, а скан QR компьютера заодно добавляет его в ваш аккаунт.`,
    columns: [
      { key: "app", label: `iPhone и iPad · ${ios.version}`, status: "В App Store", items: [
        "Режим одобрения остаётся таким, как вы его выбрали: подключение второго компьютера больше не сбрасывает «Разрешить все действия» на «Спрашивать» в других чатах.",
        "Сканирование QR компьютера заодно добавляет его в ваш аккаунт GrantTap, passkey на компьютере не нужен; телефон без входа попадает в аккаунт этого компьютера, а вход позже переносит всё в ваш.",
        "Компьютеры на Windows и Linux называются компьютерами, а не Mac. «Сейчас» предлагает убрать старые телефоны — прежние установки, которые больше суток не связывались с компьютером: карточка сначала называет их и никогда не удаляет этот iPhone.",
        "Для входа по QR на компьютере нужен GrantTap MCP 0.8.216 или новее.",
      ] },
      { key: "computer", label: `GrantTap MCP ${mcp}`, status: "В npm для компьютера", items: [
        "Выполняет вход компьютера, когда телефон сканирует его QR: в аккаунт телефона или в автоматический аккаунт без passkey, который вход позже переносит в ваш.",
        "Держит на компьютере один вход GrantTap, говорит, когда компьютер вышел из аккаунта, и без QR подключается к телефону, вошедшему в тот же аккаунт.",
        "Сообщает, когда и в каких чатах и моделях потрачены токены, и читает все секции файла для карты кода через Engine 0.1.10 (Weavatrix 2.17.18).",
        "Режимы одобрения переживают нечитаемый файл настроек, а на Linux и Windows GrantTap запускается при входе в систему. В 0.8.217 чат с телефона больше не ждёт запланированного пробуждения, а в 0.8.218 сжатие между ходами видно в чате одной строкой.",
      ] },
      { key: "next", label: "Следующее обновление для iPhone", status: next ? `Версия ${next.version} на проверке App Review` : "В тестировании", items: [
        "Видео для агента из поля ввода: оно уходит видеофайлом, а его кадры прикрепляются картинками — агенты читают картинки, но не смотрят видео.",
        "Ключ чатов для браузеров можно дать из «Устройств» — после того же предупреждения и галочки, которую вы ставите сами.",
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
    text: `GrantTap for iPhone and iPad has been on the App Store since ${calendarDate(ios.firstPublishedOn, "en")}. Version ${ios.version} arrived on ${calendarDate(ios.publishedOn, "en")}: approval modes stay as you set them, and scanning a computer’s QR also adds it to your account.`,
    columns: [
      { key: "app", label: `iPhone and iPad · ${ios.version}`, status: "On the App Store", items: [
        "Approval modes stay as you set them: pairing a second computer no longer resets Allow all actions to Ask for approval in other chats.",
        "Scanning a computer’s pairing QR also adds it to your GrantTap account, with no passkey on the computer; a phone without a sign-in joins that computer’s account, and signing in later brings everything into yours.",
        "Windows and Linux computers are called computers, not Macs. Now offers to remove old phones, earlier installs that haven’t reached a computer for a day: it names them first and never removes this iPhone.",
        "QR sign-in needs GrantTap MCP 0.8.216 or newer on the computer.",
      ] },
      { key: "computer", label: `GrantTap MCP ${mcp}`, status: "On npm for your computer", items: [
        "Signs the computer in when a phone scans its pairing QR: into the phone’s account, or an automatic account with no passkey that a later sign-in merges into yours.",
        "Keeps one GrantTap sign-in per computer, says when the computer is signed out, and links to a phone signed in to the same account without a QR.",
        "Reports when tokens were spent and by which chats and models, and reads every section of a file for the code map with Engine 0.1.10 (Weavatrix 2.17.18).",
        "Approval modes survive an unreadable settings file, and Linux and Windows computers start GrantTap at sign-in. In 0.8.217 a phone chat no longer waits behind a scheduled wakeup, and in 0.8.218 a compaction between turns shows as one line in the chat.",
      ] },
      { key: "next", label: "Next iPhone update", status: next ? `Version ${next.version} in App Review` : "In testing", items: [
        "Send a video to the agent from the composer: it goes as a video file with frames from it attached as pictures, because agents read pictures but cannot watch a video.",
        "Give the chat key to your browsers from Devices, after the same warning and a box you tick yourself.",
      ] },
    ],
    facts: "Free · iOS 15 or later · Apple Watch companion",
    badgeAlt: "Download on the App Store",
    history: "See the full version history",
    mac: `Mac: GrantTap ${mac.version} is now on the Mac App Store, released on ${calendarDate(mac.publishedOn, "en")}, with Mac Local as a one-time purchase in the app.${mac.inReview ? ` Version ${mac.inReview.version} for Mac is in App Review.` : ""}`,
    macLink: "GrantTap for Mac",
  };
}
