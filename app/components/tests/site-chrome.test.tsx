import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { SiteFooter, SiteHeader } from "../SiteChrome";

test("every page header offers Sign in beside Install and at the end of the phone menu", () => {
  render(<SiteHeader locale="en" active="pricing" />);
  const header = screen.getByRole("banner");
  const signIn = within(header).getAllByRole("link", { name: "Sign in" });
  expect(signIn.map(link => [link.className, link.getAttribute("href"), link.getAttribute("aria-current")]))
    .toEqual([["nav-account", "/account", null], ["site-menu-account", "/account", null]]);
  const menu = within(header).getByRole("navigation", { name: "Mobile navigation" });
  expect(within(menu).getAllByRole("link").at(-1)?.textContent).toBe("Sign in");
  expect(within(header).getByRole("link", { name: /Install/ }).getAttribute("href")).toBe("/#install");
});

test("the account page marks the link as current and names it Account once signed in, in Russian too", () => {
  const view = render(<SiteHeader locale="ru" active="account" />);
  expect(screen.getAllByRole("link", { name: "Войти" }).map(link => [link.getAttribute("href"), link.getAttribute("aria-current")]))
    .toEqual([["/account?lang=ru", "page"], ["/account?lang=ru", "page"]]);
  view.rerender(<SiteHeader locale="ru" active="account" signedIn />);
  expect(screen.getAllByRole("link", { name: "Аккаунт" })).toHaveLength(2);
  view.rerender(<SiteHeader locale="en" signedIn />);
  expect(screen.getAllByRole("link", { name: "Account" })).toHaveLength(2);
});

test("the footer links to sign-in and to chats in the browser", () => {
  render(<SiteFooter locale="en" />);
  const site = screen.getByRole("navigation", { name: "Site and legal" });
  expect(within(site).getByRole("link", { name: "Sign in to your account" }).getAttribute("href")).toBe("/account");
  expect(within(site).getByRole("link", { name: "Chats in the browser" }).getAttribute("href")).toBe("/control");
});

test("the Russian footer keeps the language on both links", () => {
  render(<SiteFooter locale="ru" />);
  const site = screen.getByRole("navigation", { name: "Сайт и документы" });
  expect(within(site).getByRole("link", { name: "Войти в аккаунт" }).getAttribute("href")).toBe("/account?lang=ru");
  expect(within(site).getByRole("link", { name: "Чаты в браузере" }).getAttribute("href")).toBe("/control?lang=ru");
});
