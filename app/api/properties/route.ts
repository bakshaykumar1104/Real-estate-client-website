import { NextRequest, NextResponse } from "next/server";
import { getPublicPropertiesByIds, listPublicProperties, type PropertyFilterParams } from "@/lib/db/repository";

function numParam(value: string | null): number | undefined {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function boolParam(value: string | null): boolean | undefined {
  if (value === "true" || value === "1") return true;
  return undefined;
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;

  const idsParam = sp.get("ids");
  if (idsParam) {
    const ids = idsParam.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12);
    const items = await getPublicPropertiesByIds(ids);
    return NextResponse.json({ items, total: items.length, page: 1, pageSize: items.length, totalPages: 1 });
  }

  const filters: PropertyFilterParams = {
    intent: sp.get("intent") || undefined,
    category: sp.get("category") || undefined,
    city: sp.get("city") || undefined,
    locality: sp.get("locality") || undefined,
    minPrice: numParam(sp.get("minPrice")),
    maxPrice: numParam(sp.get("maxPrice")),
    bedrooms: numParam(sp.get("bedrooms")),
    bathrooms: numParam(sp.get("bathrooms")),
    minArea: numParam(sp.get("minArea")),
    maxArea: numParam(sp.get("maxArea")),
    facing: sp.get("facing") || undefined,
    furnishing: sp.get("furnishing") || undefined,
    constructionStatus: sp.get("constructionStatus") || undefined,
    transactionType: sp.get("transactionType") || undefined,
    parking: boolParam(sp.get("parking")),
    lift: boolParam(sp.get("lift")),
    balcony: boolParam(sp.get("balcony")),
    loanAssistance: boolParam(sp.get("loanAssistance")),
    amenity: sp.get("amenity") || undefined,
    q: sp.get("q") || undefined,
    sort: (sp.get("sort") as PropertyFilterParams["sort"]) || "featured",
    page: numParam(sp.get("page")) || 1,
    pageSize: numParam(sp.get("pageSize")) || 12,
    featuredOnly: boolParam(sp.get("featured")),
  };

  const result = await listPublicProperties(filters);
  return NextResponse.json(result);
}
