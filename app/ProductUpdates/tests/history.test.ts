// @vitest-environment node
import { describe, expect, it } from "vitest";
import { helperRelease } from "..";
import { customerDocument } from "../../ProductInformation";

describe("published version history", () => {
  it("is available in both customer help documents with application and helper versions", () => {
    for (const locale of ["en", "ru"] as const) {
      const help = customerDocument("support", locale);
      const section = help.sections.find(s => s.heading === (locale === "ru" ? "История версий" : "Version history"));
      expect(section).toBeDefined();
      expect(section?.id).toBe("version-history");
      expect(section?.bullets?.join(" ")).toContain("201");
      expect(section?.bullets?.join(" ")).toContain("202");
      expect(section?.paragraphs?.[0]).toContain("App Store");
      expect(section?.paragraphs?.[0]).toContain("1.0.10");
      expect(section?.paragraphs?.[0]).not.toContain("App Review");
      expect(section?.paragraphs?.[0]).toContain("Mac App Store");
      expect(section?.paragraphs?.[0]).toMatch(/Mac[^.]*1\.0\.10/);
      expect(section?.paragraphs?.[0]).not.toMatch(/TestFlight|1\.0\.[456]\b/);
      const bullets = section!.bullets!;
      const entry = (index: number, ...parts: string[]) => {
        for (const part of parts) expect(bullets[index]).toContain(part);
      };
      entry(0, helperRelease.version, "npm");
      entry(1, "1.0.12", "App Store", "Antigravity", "0.8.234");
      entry(2, "1.0.11", "App Store", "0.8.223");
      entry(3, "1.0.10", "341", "Mac App Store", "0.8.220");
      entry(4, "1.0.10", "339", "App Store ·", "App Review", "60");
      entry(5, "0.8.219", "0.8.228", "0.8.230", "npm");
      entry(6, "1.0.9", "337", "App Store ·", "App Review", "0.8.216");
      entry(7, "0.8.216", "0.8.217", "0.8.218", "npm");
      entry(8, "1.0.8", "334", "App Store ·", "App Review", "0.8.215");
      entry(9, "1.0.7", "323", "Mac App Store", "0.8.209");
      entry(10, "0.8.209", "0.8.215", "Engine 0.1.10");
      entry(11, "1.0.7", "323", "App Store ·", "0.8.209");
      entry(12, "1.0.6", "318", "Mac App Store", "App Review");
      entry(13, "0.8.204", "0.8.208");
      entry(14, "1.0.5", "316", "App Store ·", "App Review");
      entry(15, "1.0.1", "291", "Mac App Store");
      entry(16, "0.8.199", "0.8.203");
      entry(17, "1.0.4", "314", "App Store");
      entry(18, "0.8.196", "0.8.198");
      entry(19, "1.0.3", "307", "App Store");
      entry(20, "0.8.193", "0.8.195");
      entry(21, "1.0.2", "295", "App Store", "App Review");
      entry(22, "0.8.190", "0.8.192");
      entry(23, "0.8.189", "297");
      entry(24, "0.8.188", "296");
      entry(25, "0.8.187", "Engine 0.1.8");
      entry(26, "0.8.178");
      entry(27, "289", "App Store");
      entry(28, "0.8.177");
      entry(31, "App Store", "273");
      entry(33, "0.8.167");
      entry(34, "273");
      entry(35, "0.8.166");
      entry(36, "0.8.165");
      expect(section?.bullets?.join(" ")).toContain("250");
      expect(section?.bullets?.join(" ")).toContain("0.8.83");
      expect(section?.bullets?.join(" ")).toContain("Engine 0.1.2");
      expect(section?.bullets?.join(" ")).toContain("0.8.82");
      expect(section?.bullets?.join(" ")).toContain("0.8.81");
      expect(section?.bullets?.join(" ")).toContain("206");
      expect(section?.bullets?.join(" ")).toContain("0.8.80");
      expect(section?.bullets?.join(" ")).toContain("0.8.79");
      expect(section?.bullets?.join(" ")).toContain("0.8.78");
      expect(section?.bullets?.join(" ")).toContain("0.8.77");
      expect(section?.bullets?.join(" ")).toContain("205");
      expect(section?.bullets?.join(" ")).toContain("204");
      expect(section?.bullets?.join(" ")).toContain("203");
      expect(section?.bullets?.join(" ")).toContain("0.8.75");
      expect(section?.bullets?.join(" ")).toContain("199");
      expect(section?.bullets?.join(" ")).toContain("0.8.74");
      expect(section?.links?.[0].href).toContain(`/granttap-mcp/v/${helperRelease.version}`);
    }
  });
});
