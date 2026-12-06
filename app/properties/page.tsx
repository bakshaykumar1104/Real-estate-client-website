import React, { Suspense } from "react";
import type { Metadata } from "next";
import { listPublicProperties, type PropertyFilterParams } from "@/lib/db/repository";
import { PropertiesExplorer } from "@/components/properties/PropertiesExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Properties in Visakhapatnam",
  description:
    "Search apartments, villas, independent houses, open plots, and commercial properties across Gajuwaka, Sheela Nagar, Lankelapalem, Anakapalli, and Madhurawada.",
};

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const num = (k: string) => {
    const v = str(k);
    if (!v) return undefined;
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  const filters: PropertyFilterParams = {
    intent: str("intent"),
    category: str("category"),
    locality: str("locality"),
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    bedrooms: num("bedrooms"),
    bathrooms: num("bathrooms"),
    minArea: num("minArea"),
    facing: str("facing"),
    furnishing: str("furnishing"),
    constructionStatus: str("constructionStatus"),
    transactionType: str("transactionType"),
    parking: str("parking") === "true",
    lift: str("lift") === "true",
    balcony: str("balcony") === "true",
    loanAssistance: str("loanAssistance") === "true",
    q: str("q"),
    sort: (str("sort") as PropertyFilterParams["sort"]) || "featured",
    page: num("page") || 1,
    pageSize: 12,
  };

  const initialResult = await listPublicProperties(filters);

  return (
    <Suspense fallback={<div className="p-12 text-center font-ui text-sm">Loading listings...</div>}>
      <PropertiesExplorer initialResult={initialResult} />
    </Suspense>
  );
}
