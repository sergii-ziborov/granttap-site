"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type AccountTab = { id: string; label: string; badge?: string; panel: ReactNode };

/** Links made for the old one-page account point at a section; each opens the tab that holds it now. */
const TAB_OF: Record<string, string> = { key: "chats", methods: "sign-in", danger: "account", "managed-computers": "subscription" };

/** The tab an address's `#…` opens, or null when it names none. */
export function tabFor(hash: string, ids: readonly string[]): string | null {
  let id = hash.replace(/^#/, "");
  try { id = decodeURIComponent(id); } catch { return null; }
  if (ids.includes(id)) return id;
  const holder = TAB_OF[id];
  return holder && ids.includes(holder) ? holder : null;
}

/**
 * The signed-in account as tabs, one panel at a time instead of one long page. The address keeps the open tab, so
 * a link such as `/account#devices` opens it, and every panel stays mounted, so a QR request in Chats survives a
 * look at Devices.
 */
export function AccountTabs({ tabs, label }: { tabs: AccountTab[]; label: string }) {
  const ids = tabs.map(tab => tab.id);
  const key = ids.join();
  const [open, setOpen] = useState(() => (typeof window === "undefined" ? null : tabFor(window.location.hash, ids)) ?? ids[0]);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const ids = key.split(",");
    const follow = () => {
      const hash = window.location.hash.replace(/^#/, "");
      const id = tabFor(hash, ids);
      if (!id) return;
      setOpen(id);
      // A link to a part of a tab, such as #key, scrolls to that part once its panel shows.
      if (hash !== id) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ block: "start" }));
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [key]);

  // On a narrow screen the bar scrolls sideways; the open tab is kept in view, as after opening #account.
  useEffect(() => {
    const button = buttons.current[open], list = button?.parentElement;
    if (!button || !list) return;
    const left = button.offsetLeft, right = left + button.offsetWidth;
    if (left < list.scrollLeft) list.scrollLeft = Math.max(0, left - 8);
    else if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth + 8;
  }, [open]);

  function choose(id: string, focus = false) {
    setOpen(id);
    window.history.replaceState(window.history.state, "", "#" + id);
    if (focus) buttons.current[id]?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    const at = ids.indexOf(open);
    const next = event.key === "ArrowRight" ? ids[(at + 1) % ids.length]
      : event.key === "ArrowLeft" ? ids[(at - 1 + ids.length) % ids.length]
        : event.key === "Home" ? ids[0] : event.key === "End" ? ids[ids.length - 1] : null;
    if (!next) return;
    event.preventDefault();
    choose(next, true);
  }

  return <div className="account-tabs">
    <div role="tablist" aria-label={label} className="account-tablist" onKeyDown={onKeyDown}>
      {tabs.map(tab => <button key={tab.id} type="button" role="tab" id={"tab-" + tab.id} aria-controls={"panel-" + tab.id}
        aria-selected={tab.id === open} tabIndex={tab.id === open ? 0 : -1} onClick={() => choose(tab.id)}
        ref={node => { buttons.current[tab.id] = node; }}>
        {tab.label}{tab.badge && <>{" "}<span className="account-tab-badge">{tab.badge}</span></>}
      </button>)}
    </div>
    {tabs.map(tab => <div key={tab.id} role="tabpanel" id={"panel-" + tab.id} aria-labelledby={"tab-" + tab.id}
      className="account-tabpanel" hidden={tab.id !== open}>{tab.panel}</div>)}
  </div>;
}
