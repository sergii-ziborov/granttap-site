"use client";
import { useState } from "react";
import { keyCopy } from "../EncryptionKey/copy";
import { PhoneSignIn } from "../PhoneSignIn";
import { chatsCopy } from "./copy";

/**
 * The way into chats from the account page. With the chat key in the account it opens `/control`; without it, it
 * explains the encryption, shows the risk first and asks the iPhone for the key with the same QR flow as sign-in.
 */
export function BrowserChats({ locale, stored, onKeyStored }: { locale: "en" | "ru"; stored: boolean;
  onKeyStored: () => void }) {
  const t = chatsCopy[locale], key = keyCopy[locale];
  const [asking, setAsking] = useState(false);
  // Why the last request left no key, as the page says it: the iPhone sent none, or why it was not stored.
  const [failed, setFailed] = useState<string | false>(false);
  return <section id="chats" className={"account-chats" + (stored ? " ready" : "")} aria-labelledby="chats-title">
    <h2 id="chats-title">{t.title}</h2>
    {stored ? <>
      <p className="account-chats-lead">{t.ready}</p>
      <p>{t.can}</p>
      <div className="account-row-actions"><a className="account-link-button primary" href="/control">{t.open}</a></div>
      <p className="account-note">{t.storedNote} <a href="#key">{t.manage}</a></p>
    </> : <>
      <p className="account-chats-lead">{t.locked}</p>
      <div className="account-warning" role="note"><p><strong>{key.beforeTitle}</strong> {key.risk}</p></div>
      {asking ? <PhoneSignIn locale={locale} purpose="key" onDone={(_account, result, problem) => {
        setAsking(false);
        if (result === "stored") onKeyStored(); else setFailed(result === "none" ? key.noKeySent : problem ?? "");
      }} /> : <div className="account-row-actions">
        <button type="button" className="account-link-button primary" onClick={() => { setFailed(false); setAsking(true); }}>{key.ask}</button>
      </div>}
      {failed !== false && <p role="alert" className="account-error">
        {key.notSaved}{failed ? ` ${key.reason} ${failed}.` : ""}</p>}
      <p className="account-note">{t.direct} <a href="/control">{t.directLink}</a></p>
    </>}
    <p className="account-note">{t.plan}</p>
  </section>;
}
