import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { newYearOf, NewYearGarland, NewYearGreeting } from "../index";

const eve = new Date("2026-12-31T12:00:00Z"), summer = new Date("2026-07-01T12:00:00Z");

describe("New Year dress", () => {
  it("shows from 23 December to 14 January and removes itself", () => {
    expect(newYearOf(new Date("2026-12-22T23:59:59Z"))).toBeNull();
    expect(newYearOf(new Date("2026-12-23T00:00:00Z"))).toBe(2027);
    expect(newYearOf(new Date("2027-01-14T23:59:59Z"))).toBe(2027);
    expect(newYearOf(new Date("2027-01-15T00:00:00Z"))).toBeNull();
  });
  it("greets in the page's language", () => {
    expect(renderToStaticMarkup(<NewYearGreeting locale="ru" now={eve} />)).toContain("С Новым 2027 годом!");
    expect(renderToStaticMarkup(<NewYearGreeting locale="en" now={eve} />)).toContain("Happy New Year 2027!");
    expect(renderToStaticMarkup(<NewYearGreeting locale="en" now={summer} />)).toBe("");
  });
  it("is decoration only", () => {
    expect(renderToStaticMarkup(<NewYearGarland now={eve} />)).toMatch(/^<div class="new-year" aria-hidden="true">/);
    expect(renderToStaticMarkup(<NewYearGarland now={summer} />)).toBe("");
  });
});
