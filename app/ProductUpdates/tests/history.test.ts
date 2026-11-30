// @vitest-environment node
import { describe, expect, it } from "vitest";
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
      expect(section?.paragraphs?.[0]).toContain("1.0.8");
      expect(section?.paragraphs?.[0]).toContain("1.0.9");
      expect(section?.paragraphs?.[0]).toContain("Mac App Store");
      expect(section?.paragraphs?.[0]).toContain("1.0.7");
      expect(section?.paragraphs?.[0]).not.toMatch(/TestFlight|1\.0\.[456]\b/);
      const bullets = section!.bullets!;
      const entry = (index: number, ...parts: string[]) => {
        for (const part of parts) expect(bullets[index]).toContain(part);
      };
      entry(0, "1.0.9", "337", "App Review", "0.8.216");
      expect(bullets[0]).not.toContain("App Store ·");
      entry(1, "0.8.216", "0.8.217", "npm");
      entry(2, "1.0.8", "334", "App Store ·", "App Review", "0.8.215");
      entry(3, "1.0.7", "323", "Mac App Store", "0.8.209");
      entry(4, "0.8.209", "0.8.215", "Engine 0.1.10");
      entry(5, "1.0.7", "323", "App Store ·", "0.8.209");
      entry(6, "1.0.6", "318", "Mac App Store", "App Review");
      entry(7, "0.8.204", "0.8.208");
      entry(8, "1.0.5", "316", "App Store ·", "App Review");
      entry(9, "1.0.1", "291", "Mac App Store");
      entry(10, "0.8.199", "0.8.203");
      entry(11, "1.0.4", "314", "App Store");
      entry(12, "0.8.196", "0.8.198");
      entry(13, "1.0.3", "307", "App Store");
      entry(14, "0.8.193", "0.8.195");
      entry(15, "1.0.2", "295", "App Store", "App Review");
      entry(16, "0.8.190", "0.8.192");
      entry(17, "0.8.189", "297");
      entry(18, "0.8.188", "296");
      entry(19, "0.8.187", "Engine 0.1.8");
      entry(20, "0.8.178");
      entry(21, "289", "App Store");
      entry(22, "0.8.177");
      entry(25, "App Store", "273");
      entry(27, "0.8.167");
      entry(28, "273");
      entry(29, "0.8.166");
      entry(30, "0.8.165");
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
      expect(section?.links?.[0].href).toContain("/granttap-mcp/v/0.8.217");
    }
  });
});
