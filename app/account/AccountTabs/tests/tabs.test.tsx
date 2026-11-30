import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AccountTabs, tabFor } from "..";

afterEach(() => window.history.replaceState(null, "", "/account"));

const tabs = [
  { id: "chats", label: "Chats", panel: <p>chat panel</p> },
  { id: "devices", label: "Devices", badge: "4", panel: <p>device panel</p> },
  { id: "account", label: "Account", panel: <section id="danger"><p>danger panel</p></section> },
];

describe("account tabs", () => {
  it("shows one panel at a time and keeps the open tab in the address", () => {
    render(<AccountTabs label="Account sections" tabs={tabs} />);
    expect(screen.getByRole("tablist", { name: "Account sections" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Chats" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("chat panel").closest("[role=tabpanel]")?.hasAttribute("hidden")).toBe(false);
    expect(screen.getByText("device panel").closest("[role=tabpanel]")?.hasAttribute("hidden")).toBe(true);
    fireEvent.click(screen.getByRole("tab", { name: "Devices 4" }));
    expect(screen.getByText("device panel").closest("[role=tabpanel]")?.hasAttribute("hidden")).toBe(false);
    expect(screen.getByText("chat panel").closest("[role=tabpanel]")?.hasAttribute("hidden")).toBe(true);
    expect(window.location.hash).toBe("#devices");
  });

  it("moves with the arrow keys and wraps around", () => {
    render(<AccountTabs label="Sections" tabs={tabs} />);
    const list = screen.getByRole("tablist");
    fireEvent.keyDown(list, { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "Account" }).getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Account" }));
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Chats" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "Chats" }).tabIndex).toBe(0);
    expect(screen.getByRole("tab", { name: "Account" }).tabIndex).toBe(-1);
  });

  it("opens the tab an address names, including the old one-page section links", () => {
    window.history.replaceState(null, "", "/account#danger");
    render(<AccountTabs label="Sections" tabs={tabs} />);
    expect(screen.getByRole("tab", { name: "Account" }).getAttribute("aria-selected")).toBe("true");
    const ids = tabs.map(tab => tab.id);
    expect(tabFor("#key", ids)).toBe("chats");
    expect(tabFor("#devices", ids)).toBe("devices");
    expect(tabFor("#methods", ids)).toBeNull();
    expect(tabFor("#%E0%A4%A", ids)).toBeNull();
    expect(tabFor("", ids)).toBeNull();
  });
});
