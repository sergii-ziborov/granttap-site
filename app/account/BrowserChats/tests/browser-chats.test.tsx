import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { BrowserChats } from "..";

const phone = vi.hoisted(() => ({ purposes: [] as string[] }));
vi.mock("../../PhoneSignIn", () => ({ PhoneSignIn: ({ purpose, onDone }: { purpose: string; onDone: (account: string, key: string, problem?: string) => void }) => {
  phone.purposes.push(purpose);
  return <div><button type="button" onClick={() => onDone("a", "stored")}>phone stored</button>
    <button type="button" onClick={() => onDone("a", "failed")}>phone failed</button>
    <button type="button" onClick={() => onDone("a", "failed", "its digest is not the one the phone approved (HTTP 400)")}>phone refused</button>
    <button type="button" onClick={() => onDone("a", "none")}>phone none</button></div>;
} }));
afterEach(() => { vi.restoreAllMocks(); phone.purposes.length = 0; });

test("with the key in the account it opens chats and says what the browser can do", () => {
  render(<BrowserChats locale="en" stored onKeyStored={() => {}} />);
  const block = screen.getByRole("region", { name: "Chats in the browser" });
  expect(within(block).getByRole("link", { name: "Open chats" }).getAttribute("href")).toBe("/control");
  expect(within(block).getByText(/answer approvals and questions, send messages and start new Tasks/)).toBeTruthy();
  expect(within(block).getByRole("link", { name: "Manage the key" }).getAttribute("href")).toBe("#key");
  expect(within(block).queryByRole("button")).toBeNull();
});

test("without the key it explains the encryption and the risk before asking the iPhone for the key", () => {
  const stored = vi.fn();
  render(<BrowserChats locale="en" stored={false} onKeyStored={stored} />);
  const block = screen.getByRole("region", { name: "Chats in the browser" });
  expect(within(block).getByText(/end-to-end encrypted, so GrantTap's servers and this browser can't read them yet/)).toBeTruthy();
  const risk = within(block).getByRole("note");
  const ask = within(block).getByRole("button", { name: "Get the key from my iPhone" });
  expect(risk.textContent).toMatch(/If granttap.com is ever hacked/);
  expect(risk.compareDocumentPosition(ask) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(within(block).getByText(/No iPhone nearby\?/).querySelector("a")?.getAttribute("href")).toBe("/control");
  expect(phone.purposes).toEqual([]);
  fireEvent.click(ask);
  expect(phone.purposes).toContain("key");
  fireEvent.click(screen.getByRole("button", { name: "phone failed" }));
  expect(screen.getByRole("alert").textContent).toBe("The key wasn't saved. Try again.");
  expect(stored).not.toHaveBeenCalled();
  // What failed is said, so a refusal can be told apart from an approval without the key.
  fireEvent.click(screen.getByRole("button", { name: "Get the key from my iPhone" }));
  fireEvent.click(screen.getByRole("button", { name: "phone refused" }));
  expect(screen.getByRole("alert").textContent)
    .toBe("The key wasn't saved. Try again. Why: its digest is not the one the phone approved (HTTP 400).");
  fireEvent.click(screen.getByRole("button", { name: "Get the key from my iPhone" }));
  fireEvent.click(screen.getByRole("button", { name: "phone none" }));
  expect(screen.getByRole("alert").textContent).toMatch(/Why: the iPhone approved without the key/);
  fireEvent.click(screen.getByRole("button", { name: "Get the key from my iPhone" }));
  expect(screen.queryByRole("alert")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "phone stored" }));
  expect(stored).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("alert")).toBeNull();
});

test("speaks Russian and keeps the subscription note", () => {
  render(<BrowserChats locale="ru" stored={false} onKeyStored={() => {}} />);
  const block = screen.getByRole("region", { name: "Чаты в браузере" });
  expect(within(block).getByRole("button", { name: "Получить ключ с iPhone" })).toBeTruthy();
  expect(within(block).getByText(/Если granttap.com когда-нибудь взломают/)).toBeTruthy();
  expect(within(block).getByText(/нужна активная подписка GrantTap/)).toBeTruthy();
});
