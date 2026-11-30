"use client";
import Image from "next/image";
import Link from "next/link";
import type { Locale } from "../../components/Locale";
import { BrowserSafety } from "./panels";

const copy = {
  en: {
    title: "Your agents. Wherever you are.",
    lead: "Continue Tasks, answer questions and keep work moving across your computers.",
    loading: "Verifying your account…",
    signInTitle: "Sign in to see your chats",
    signInLead: "Use the account your iPhone and computers already use: a passkey, a QR code scanned with GrantTap on your iPhone, or your login and password.",
    signIn: "Sign in",
    signInNote: "After you sign in, you come straight back here.",
    planTitle: "GrantTap access is required",
    planLead: "An active subscription, including its free trial, unlocks control.",
    plans: "View plans", account: "Manage account",
    planNote: "Subscribe in GrantTap for iPhone or iPad from the App Store, then check again. Every plan starts with 7 days free for new subscribers. TestFlight builds need a subscription too, and Apple does not charge for it there.",
    check: "Check again",
    unavailable: "Account verification is temporarily unavailable.",
    retry: "Retry",
    keyTitle: "Your chats need a key in this browser",
    keyLead: "Chats are end-to-end encrypted, so this browser can't read them yet. Get the key from GrantTap on your iPhone on your account page, or connect a computer below while GrantTap MCP runs on it.",
    keyAction: "Get the key from my iPhone",
    firstTitle: "Connect your first computer",
    firstLead: "Authorize this browser once. Afterwards relay can keep messages while the computer is offline.",
  },
  ru: {
    title: "Ваши агенты. Где бы вы ни были.",
    lead: "Продолжайте задачи, отвечайте на вопросы и двигайте работу на всех своих компьютерах.",
    loading: "Проверяем аккаунт…",
    signInTitle: "Войдите, чтобы увидеть чаты",
    signInLead: "Используйте аккаунт, к которому уже подключены iPhone и компьютеры: passkey, QR-код, отсканированный в GrantTap на iPhone, или логин и пароль.",
    signIn: "Войти",
    signInNote: "После входа вы сразу вернётесь сюда.",
    planTitle: "Нужен доступ GrantTap",
    planLead: "Управление открывает активная подписка, включая пробный период.",
    plans: "Посмотреть тарифы", account: "Управлять аккаунтом",
    planNote: "Оформите подписку в GrantTap для iPhone или iPad из App Store и проверьте снова. Новые подписчики получают 7 бесплатных дней на любом тарифе. Сборкам TestFlight тоже нужна подписка, и Apple не берёт за неё плату.",
    check: "Проверить снова",
    unavailable: "Проверка аккаунта временно недоступна.",
    retry: "Повторить",
    keyTitle: "Чатам нужен ключ в этом браузере",
    keyLead: "Чаты защищены сквозным шифрованием, поэтому этот браузер пока не может их прочитать. Получите ключ из GrantTap на iPhone на странице аккаунта или подключите компьютер ниже, пока на нём работает GrantTap MCP.",
    keyAction: "Получить ключ с iPhone",
    firstTitle: "Подключите первый компьютер",
    firstLead: "Разрешите этот браузер один раз. Потом relay сохранит сообщения, пока компьютер выключен.",
  },
};

/** Before the workspace: says what to do next for a missing sign-in, subscription or account service. */
export function AccessGate({ locale, status, retry }: { locale: Locale; status: string; retry: () => void }) {
  const t = copy[locale];
  return <section className="gt-access-gate">
    <Link href="/"><Image unoptimized src="/app-icon.png" width={52} height={52} alt="GrantTap" /></Link>
    <p className="gt-eyebrow">GrantTap Web</p><h1>{t.title}</h1>
    <p>{t.lead}</p>
    {status === "loading" ? <p role="status">{t.loading}</p> : status === "signin"
      ? <><h2>{t.signInTitle}</h2><p>{t.signInLead}</p>
        <a className="gt-primary" href="/account?returnTo=control">{t.signIn} <span aria-hidden="true">→</span></a>
        <p className="gt-muted">{t.signInNote}</p></>
      : status === "subscription" ? <><h2>{t.planTitle}</h2>
        <p>{t.planLead}</p>
        <div className="gt-actions"><a className="gt-primary" href="/pricing">{t.plans}</a><a href="/account">{t.account}</a></div>
        <p className="gt-muted">{t.planNote}</p>
        <button onClick={retry}>{t.check}</button></>
      : <><p role="alert">{t.unavailable}</p><button onClick={retry}>{t.retry}</button></>}
    <BrowserSafety compact locale={locale} />
  </section>;
}

/** No computer is readable in this browser yet: point to the iPhone key on the account page, or the list below. */
export function KeyNeeded({ locale, computers }: { locale: Locale; computers: number }) {
  const t = copy[locale];
  return computers ? <div className="gt-key-needed"><h2>{t.keyTitle}</h2><p>{t.keyLead}</p>
    <div className="gt-actions"><a className="gt-primary" href="/account#chats">{t.keyAction}</a></div></div>
    : <><h2>{t.firstTitle}</h2><p>{t.firstLead}</p></>;
}
