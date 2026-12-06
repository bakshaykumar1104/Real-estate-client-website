"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GitCompareArrows, Plus, Trash2 } from "lucide-react";
import { formatInrCompact } from "@/lib/finance/emi";
import { usePlatform } from "@/components/providers/PlatformProvider";
import type { PublicPropertyDTO } from "@/types/domain";

export default function ComparePage() {
  const { compareIds, removeFromCompare, toggleCompare, clearCompare } = usePlatform();
  const [comparedProperties, setComparedProperties] = useState<PublicPropertyDTO[]>([]);
  const [catalogChoices, setCatalogChoices] = useState<PublicPropertyDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError(null);
      try {
        const [cmpRes, catRes] = await Promise.all([
          compareIds.length > 0
            ? fetch(`/api/properties?ids=${encodeURIComponent(compareIds.join(","))}`).then((r) => {
                if (!r.ok) throw new Error("Failed to load compared properties");
                return r.json();
              })
            : Promise.resolve({ items: [] }),
          fetch("/api/properties?pageSize=20").then((r) => {
            if (!r.ok) throw new Error("Failed to load property catalog");
            return r.json();
          }),
        ]);
        if (!cancelled) {
          setComparedProperties(cmpRes.items || []);
          setCatalogChoices(catRes.items || []);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load properties for comparison. Please refresh and try again.");
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [compareIds]);

  const rows: Array<{
    label: string;
    getValue: (p: PublicPropertyDTO) => string;
  }> = [
    {
      label: "Price",
      getValue: (p) =>
        p.is_price_on_request
          ? "Price on Request"
          : p.price_unit === "per_month" && p.price_inr
            ? `${formatInrCompact(p.price_inr)} / mo`
            : formatInrCompact(p.price_inr),
    },
    { label: "Location", getValue: (p) => `${p.locality}, ${p.city}` },
    { label: "Property Type", getValue: (p) => p.category },
    { label: "Bedrooms", getValue: (p) => (p.bedrooms !== null ? `${p.bedrooms} BHK` : "N/A") },
    { label: "Bathrooms", getValue: (p) => (p.bathrooms !== null ? String(p.bathrooms) : "N/A") },
    {
      label: "Built-up Area",
      getValue: (p) => (p.built_up_area_sqft ? `${p.built_up_area_sqft.toLocaleString("en-IN")} sq.ft` : "N/A"),
    },
    {
      label: "Plot Area",
      getValue: (p) => (p.plot_area_sqyd ? `${p.plot_area_sqyd} sq.yd` : "N/A"),
    },
    {
      label: "Price / Sq.Ft",
      getValue: (p) =>
        p.is_price_on_request
          ? "Private"
          : p.price_per_sqft
            ? `₹${p.price_per_sqft.toLocaleString("en-IN")}`
            : "N/A",
    },
    { label: "Facing", getValue: (p) => p.facing || "Not specified" },
    { label: "Furnishing", getValue: (p) => p.furnishing.replace("_", " ") },
    { label: "Parking", getValue: (p) => (p.parking_spaces > 0 ? `${p.parking_spaces} Slot(s)` : "Open") },
    { label: "Availability", getValue: (p) => p.availability_label_en },
    { label: "Amenities", getValue: (p) => (p.amenities.length ? p.amenities.slice(0, 4).join(", ") : "Standard") },
    { label: "Approval Notes", getValue: (p) => p.approval_info || "Confirm on inspection" },
  ];

  function rowHasDifference(getValue: (p: PublicPropertyDTO) => string): boolean {
    if (comparedProperties.length < 2) return false;
    const vals = new Set(comparedProperties.map(getValue));
    return vals.size > 1;
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#123C32]/12 pb-6">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
            Side-by-Side Evaluation
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#14251F] mt-1">
            Compare Properties ({comparedProperties.length}/4)
          </h1>
          <p className="text-sm text-[#68766F] mt-2">
            Highlight objective differences in pricing, areas, facing, and approvals across up to four selected listings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {comparedProperties.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="px-4 py-2 rounded-xl border border-[#123C32]/20 text-xs font-ui font-semibold text-[#14251F] hover:bg-white"
            >
              Clear Comparison
            </button>
          )}
          <Link
            href="/properties"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#123C32] text-white text-xs font-ui font-semibold"
          >
            <Plus className="w-4 h-4 text-[#D9F36B]" />
            <span>Browse More Properties</span>
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-ui text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-64 bg-white rounded-2xl border border-[#123C32]/10 animate-pulse" />
      ) : comparedProperties.length === 0 ? (
        <div className="bg-white border border-[#123C32]/15 rounded-2xl p-8 sm:p-10 space-y-6">
          <div className="text-center space-y-2">
            <GitCompareArrows className="w-10 h-10 text-[#123C32] mx-auto" />
            <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
              No Properties Selected for Comparison Yet
            </h2>
            <p className="text-sm text-[#68766F] max-w-lg mx-auto">
              Select up to four properties below or from the listing catalog to inspect specifications side by side.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {catalogChoices.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-[#123C32]/15 bg-[#F3F0E6] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-ui text-xs text-[#123C32] font-semibold">{item.property_code}</p>
                  <p className="font-ui text-sm font-medium text-[#14251F] truncate">{item.title_en}</p>
                  <p className="font-ui text-xs text-[#68766F]">{item.locality}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCompare(item.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#123C32] text-white text-xs font-ui font-semibold shrink-0"
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white border border-[#123C32]/15 rounded-2xl overflow-x-auto shadow-sm">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#123C32]/12">
                  <th className="p-5 w-48 font-ui text-xs uppercase tracking-wider text-[#68766F] align-top bg-[#F3F0E6]/60">
                    Specification
                    <p className="font-normal normal-case text-[11px] mt-1">
                      Rows shaded cream indicate differences.
                    </p>
                  </th>
                  {comparedProperties.map((prop) => {
                    const thumb =
                      prop.media.find((m) => m.type === "image")?.url ||
                      "/images/apartment-exterior.webp";
                    return (
                      <th key={prop.id} className="p-5 align-top min-w-[220px]">
                        <div className="space-y-3">
                          <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#0B1512]">
                            <Image src={thumb} alt={prop.title_en} fill sizes="240px" className="object-cover" />
                          </div>
                          <div>
                            <span className="font-ui text-[11px] font-semibold text-[#123C32]">
                              {prop.property_code}
                            </span>
                            <Link
                              href={`/property/${prop.slug}`}
                              className="block font-editorial text-xl font-semibold text-[#14251F] hover:text-[#123C32] mt-0.5 line-clamp-2"
                            >
                              {prop.title_en}
                            </Link>
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <Link
                              href={`/property/${prop.slug}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#123C32] text-white font-ui text-xs font-semibold"
                            >
                              <span>Enquire</span>
                              <ArrowRight className="w-3 h-3 text-[#D9F36B]" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCompare(prop.id)}
                              aria-label={`Remove ${prop.title_en} from comparison`}
                              className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#123C32]/10 font-ui text-xs sm:text-sm">
                {rows.map((row) => {
                  const differs = rowHasDifference(row.getValue);
                  return (
                    <tr key={row.label} className={differs ? "bg-[#F3F0E6]/85" : "bg-white"}>
                      <td className="p-4 font-semibold text-[#14251F] bg-[#F3F0E6]/50">
                        {row.label}
                      </td>
                      {comparedProperties.map((prop) => (
                        <td key={`${row.label}-${prop.id}`} className="p-4 text-[#14251F] capitalize">
                          {row.getValue(prop)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {comparedProperties.length < 4 && (
            <div className="bg-white border border-[#123C32]/12 rounded-2xl p-5 space-y-3">
              <h3 className="font-ui text-xs uppercase tracking-wider font-semibold text-[#123C32]">
                Add or Replace With Another Listing
              </h3>
              <div className="flex flex-wrap gap-2">
                {catalogChoices
                  .filter((c) => !compareIds.includes(c.id))
                  .slice(0, 6)
                  .map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCompare(c.id)}
                      className="px-3 py-2 rounded-xl border border-[#123C32]/20 bg-[#F3F0E6] hover:bg-white font-ui text-xs text-[#14251F]"
                    >
                      + {c.property_code}: {c.locality} ({c.category})
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
