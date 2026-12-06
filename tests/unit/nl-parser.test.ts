import { describe, expect, it } from "vitest";
import { parseNaturalLanguageSearch } from "@/lib/search/nl-parser";

describe("Natural Language Property Search Parser", () => {
  it("parses prompt example: 3 BHK flats under ₹60 lakh near Gajuwaka", () => {
    const res = parseNaturalLanguageSearch("Show me 3 BHK flats under ₹60 lakh near Gajuwaka.");
    expect(res.bedrooms).toBe(3);
    expect(res.category).toBe("Apartments");
    expect(res.maxPriceInr).toBe(6_000_000);
    expect(res.localitySlug).toBe("gajuwaka");
    expect(res.confidence).toBe("high");
  });

  it("parses rental queries cleanly", () => {
    const res = parseNaturalLanguageSearch("2 BHK apartment for rent in Visakhapatnam");
    expect(res.intent).toBe("rent");
    expect(res.bedrooms).toBe(2);
    expect(res.category).toBe("Apartments");
    expect(res.localitySlug).toBe("visakhapatnam");
  });

  it("parses plot queries and crores", () => {
    const res = parseNaturalLanguageSearch("Open plots in Lankelapalem under 1.2 Cr");
    expect(res.category).toBe("Open Plots");
    expect(res.intent).toBe("plot");
    expect(res.localitySlug).toBe("lankelapalem");
    expect(res.maxPriceInr).toBe(12_000_000);
  });

  it("falls back gracefully on unstructured queries", () => {
    const res = parseNaturalLanguageSearch("quiet garden");
    expect(res.confidence).toBe("low");
    expect(res.keywordQuery).toBe("quiet garden");
  });
});
