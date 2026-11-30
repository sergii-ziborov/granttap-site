"use client";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import type { PublicKeyCredentialCreationOptionsJSON, PublicKeyCredentialRequestOptionsJSON } from "@simplewebauthn/browser";
import { useEffect, useState } from "react";
import { LanguageToggle, useLocale } from "../components/Locale";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { accountApi } from "./client";
import { accountCopy } from "./copy";
import type { KeyResult } from "./PhoneSignIn";
import { accountReturnPath } from "./return-path";
import { SignedInAccount } from "./SignedInAccount";
import { SignInMethods } from "./SignInMethods";

type Ceremony<T> = { ceremonyId: string; options: T };
type Account = { accountId: string };

async function post<T>(path: string, body?: unknown): Promise<T> {
  const result = await accountApi<T>(path, { method: "POST", body: body ?? {} });
  if (!result.ok) throw new Error(`Account request: ${result.status}`);
  return result.body;
}

/** Signed-out choices (passkey, iPhone QR, password, sign-in token) or the signed-in account area. */
export function AccountView() {
  const { locale, setLocale } = useLocale();
  const t = accountCopy[locale];
  const [accountId, setAccountId] = useState<string | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>();
  const [toChats, setToChats] = useState(false);

  useEffect(() => {
    let active = true;
    const destination = accountReturnPath(window.location.search);
    const settle = (account: string | null) => {
      if (!active) return;
      setToChats(Boolean(destination)); setAccountId(account);
      if (account && destination) window.location.assign(destination);
    };
    void accountApi<Account>("me").then(result => settle(result.ok ? result.body?.accountId ?? null : null), () => settle(null));
    return () => { active = false; };
  }, []);

  function signedIn(id: string, key: KeyResult = "none", keyProblem?: string) {
    setError(null); setNotice(key === "failed" ? `${t.keyNotSaved}${keyProblem ? ` ${t.keyReason} ${keyProblem}.` : ""}` : undefined);
    setAccountId(id);
    const destination = accountReturnPath(window.location.search);
    if (destination) window.location.assign(destination);
  }

  async function enter(kind: "registration" | "authentication", crossDevice = false) {
    setBusy(true);
    setError(null);
    try {
      if (!window.PublicKeyCredential) throw new Error("Passkey unavailable");
      const ceremony = kind === "registration"
        ? await post<Ceremony<PublicKeyCredentialCreationOptionsJSON>>("registration/options")
        : await post<Ceremony<PublicKeyCredentialRequestOptionsJSON>>("authentication/options");
      const response = kind === "registration"
        ? await startRegistration({ optionsJSON: ceremony.options as PublicKeyCredentialCreationOptionsJSON })
        : await startAuthentication({ optionsJSON: crossDevice
          ? { ...ceremony.options as PublicKeyCredentialRequestOptionsJSON, hints: ["hybrid"] }
          : ceremony.options as PublicKeyCredentialRequestOptionsJSON });
      const account = await post<Account>(kind + "/verify", { ceremonyId: ceremony.ceremonyId, response });
      signedIn(account.accountId);
    } catch (cause) {
      setError(cause instanceof Error && cause.message === "Passkey unavailable" ? t.unavailable : t.passkeyFailed);
    } finally { setBusy(false); }
  }

  return <div className="account-page">
    <SiteHeader locale={locale} active="account" signedIn={Boolean(accountId)}
      languageControl={<LanguageToggle locale={locale} setLocale={setLocale} />} />
    <main className={"account-main " + (accountId ? "signed-in" : "signed-out")}>
      {accountId === undefined ? <header className="account-head"><h1>{t.title}</h1>
        <p role="status" className="account-note">{t.loading}</p></header> : accountId
        ? <SignedInAccount key={accountId} locale={locale} accountId={accountId} notice={notice}
          onSignedOut={() => { setNotice(undefined); setAccountId(null); }} />
        : <div className="account-signin-layout">
          <section className="account-card" aria-labelledby="account-signin-title">
            <p className="account-kicker">{t.kicker}</p>
            <h1 id="account-signin-title">{t.signInTitle}</h1>
            <p className="account-lead">{toChats ? t.signInLeadChats : t.signInLead}</p>
            <SignInMethods locale={locale} busy={busy} error={error} onBusyChange={setBusy}
              onPasskey={(kind, crossDevice) => void enter(kind, crossDevice)} onSignedIn={signedIn} />
          </section>
          <aside className="account-aside" aria-labelledby="account-aside-title">
            <h2 id="account-aside-title">{t.asideTitle}</h2>
            <ul>{t.aside.map(([title, text]) => <li key={title}><strong>{title}</strong><span>{text}</span></li>)}</ul>
            <a href={locale === "ru" ? "/security?lang=ru" : "/security"}>{t.security}</a>
          </aside>
        </div>}
    </main>
    <SiteFooter locale={locale} />
  </div>;
}
