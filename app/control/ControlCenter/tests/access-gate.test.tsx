import "fake-indexeddb/auto";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { ControlCenter } from "..";
import { BrowserKeyVault } from "../../BrowserKeys";
import { browserFixture } from "./browser-fixture";

vi.mock("../../RelayConnection", async () => {
  const { FixtureRelayConnection } = await import("./browser-fixture");
  return { BrowserRelayConnection: FixtureRelayConnection };
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); window.localStorage.clear(); document.documentElement.lang = "en"; });

it("sends a signed-out visitor to the account page with a way back, and says which sign-ins work", async () => {
  await browserFixture("signin"); render(<ControlCenter />);
  expect(await screen.findByRole("heading", { name: "Sign in to see your chats" })).toBeTruthy();
  expect(screen.getByText(/a passkey, a QR code scanned with GrantTap on your iPhone, or your login and password/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "Sign in" }).getAttribute("href")).toBe("/account?returnTo=control");
  expect(screen.getByText("After you sign in, you come straight back here.")).toBeTruthy();
});

it("speaks Russian when the visitor chose it on the site", async () => {
  window.localStorage.setItem("granttap.locale", "ru");
  await browserFixture("signin"); render(<ControlCenter />);
  expect((await screen.findByRole("link", { name: "Войти" })).getAttribute("href")).toBe("/account?returnTo=control");
  expect(screen.getByRole("heading", { name: "Хранилище браузера защищено слабее, чем нативное приложение." })).toBeTruthy();
  expect(screen.getByRole("link", { name: /Подробнее о GrantTap в браузере/ }).getAttribute("href")).toBe("/guide/browser-control");
});

it("without a key for any computer, points to the iPhone key on the account page and keeps the direct connection", async () => {
  const f = await browserFixture();
  await new BrowserKeyVault().update(f.accountId, old => ({ ...old, pairings: [] }));
  render(<ControlCenter />);
  const notice = (await screen.findByRole("heading", { name: "Your chats need a key in this browser" })).closest("div")!;
  expect(within(notice).getByText(/end-to-end encrypted, so this browser can't read them yet/)).toBeTruthy();
  expect(within(notice).getByRole("link", { name: "Get the key from my iPhone" }).getAttribute("href")).toBe("/account#chats");
  expect(screen.getByRole("button", { name: "Connect browser" })).toBeTruthy();
});

it("asks for a first computer before any key can help", async () => {
  const { KeyNeeded } = await import("../gate");
  render(<KeyNeeded locale="ru" computers={0} />);
  expect(screen.getByRole("heading", { name: "Подключите первый компьютер" })).toBeTruthy();
  expect(screen.queryByRole("link")).toBeNull();
});

it("tells an account service failure apart from a missing sign-in", async () => {
  await browserFixture();
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({}, { status: 503 })));
  render(<ControlCenter />);
  expect((await screen.findByRole("alert")).textContent).toBe("Account verification is temporarily unavailable.");
  expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
});
