"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { parseNaturalLanguageSearch } from "@/lib/search/nl-parser";
import { usePlatform } from "@/components/providers/PlatformProvider";

export function IntelligentSearchPanel() {
  const router = useRouter();
  const { t } = usePlatform();

  const [mode, setMode] = useState<"buy" | "rent" | "new_project" | "plot">("buy");
  const [nlQuery, setNlQuery] = useState("");
  const [interpretedTokens, setInterpretedTokens] = useState<string[]>([]);
  const [nlNotice, setNlNotice] = useState<string | null>(null);

  const [locality, setLocality] = useState("all");
  const [category, setCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("all");
  const [constructionStatus, setConstructionStatus] = useState("all");

  function handleInterpretNaturalQuery() {
    if (!nlQuery.trim()) return;
    const parsed = parseNaturalLanguageSearch(nlQuery);
    setInterpretedTokens(parsed.interpretedTokens);

    if (parsed.intent) setMode(parsed.intent);
    if (parsed.localitySlug) setLocality(parsed.localitySlug);
    if (parsed.category) setCategory(parsed.category);
    if (parsed.minPriceInr) setMinPrice(String(parsed.minPriceInr));
    if (parsed.maxPriceInr) setMaxPrice(String(parsed.maxPriceInr));
    if (parsed.bedrooms) setBedrooms(String(parsed.bedrooms));
    if (parsed.readyToMove) setConstructionStatus("ready_to_move");

    if (parsed.confidence === "low") {
      setNlNotice("Could not detect specific filters — keyword search will run across all listings.");
    } else if (parsed.confidence === "partial") {
      setNlNotice("Partial match detected. Please review or adjust the filters below before searching.");
    } else {
      setNlNotice(null);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("intent", mode);
    if (locality !== "all") params.set("locality", locality);
    if (category !== "all") params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (bedrooms !== "all" && category !== "Open Plots" && mode !== "plot") {
      params.set("bedrooms", bedrooms);
    }
    if (constructionStatus !== "all") params.set("constructionStatus", constructionStatus);
    if (nlQuery.trim() && interpretedTokens.length === 0) {
      params.set("q", nlQuery.trim());
    }
    router.push(`/properties?${params.toString()}`);
  }

  const modes: Array<{ id: "buy" | "rent" | "new_project" | "plot"; label: string }> = [
    { id: "buy", label: t("search_mode_buy") },
    { id: "rent", label: t("search_mode_rent") },
    { id: "new_project", label: t("search_mode_new_project") },
    { id: "plot", label: t("search_mode_plot") },
  ];

  return (
    <section
      id="property-search-panel"
      aria-label="Property search"
      className="atlas-search relative z-20 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 -mt-16"
    >
      <div className="atlas-search__panel bg-white rounded-2xl border border-[#123C32]/15 shadow-[0_20px_50px_-15px_rgba(11,21,18,0.24)] p-5 sm:p-7 space-y-5">
        {/* Top Row: Mode Switcher + Natural Language Query */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#123C32]/10 pb-4">
          <div role="tablist" aria-label="Search mode" className="atlas-search__tabs flex flex-wrap gap-2">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => {
                  setMode(m.id);
                  if (m.id === "plot") {
                    setCategory("Open Plots");
                    setBedrooms("all");
                  } else if (m.id === "new_project") {
                    setCategory("Residential Projects");
                  } else if (m.id === "rent") {
                    setCategory("Rental Properties");
                  } else if (category === "Open Plots" || category === "Rental Properties") {
                    setCategory("all");
                  }
                }}
                className={`px-4 py-2 rounded-xl font-ui text-xs sm:text-sm font-semibold transition-colors min-h-[40px] ${
                  mode === m.id
                    ? "bg-[#123C32] text-white"
                    : "bg-[#F3F0E6] text-[#14251F] hover:bg-[#123C32]/10"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Natural Language Input */}
          <div className="flex flex-1 lg:max-w-lg gap-2">
            <div className="relative flex-1">
              <Sparkles className="w-4 h-4 text-[#D9F36B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={nlQuery}
                onChange={(e) => setNlQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleInterpretNaturalQuery();
                  }
                }}
                placeholder={t("search_nl_placeholder")}
                aria-label="Natural language property query"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#123C32]/20 bg-[#F3F0E6] text-xs sm:text-sm text-[#14251F] focus:bg-white"
              />
            </div>
            <button
              type="button"
              onClick={handleInterpretNaturalQuery}
              className="px-3.5 py-2 rounded-xl border border-[#123C32]/25 text-xs font-ui font-semibold text-[#123C32] hover:bg-[#123C32]/5 shrink-0 min-h-[40px]"
            >
              {t("search_nl_button")}
            </button>
          </div>
        </div>

        {/* Interpreted Filters Feedback */}
        {(interpretedTokens.length > 0 || nlNotice) && (
          <div className="bg-[#F3F0E6] border border-[#D9F36B]/40 rounded-xl px-4 py-2.5 flex flex-wrap items-center gap-2 text-xs font-ui">
            <span className="font-semibold text-[#123C32]">{t("search_interpreted_label")}</span>
            {interpretedTokens.map((tok) => (
              <span
                key={tok}
                className="px-2.5 py-1 rounded-md bg-white border border-[#123C32]/15 text-[#14251F] font-medium"
              >
                {tok}
              </span>
            ))}
            {nlNotice && <span className="text-[#68766F]">{nlNotice}</span>}
          </div>
        )}

        {/* Structured Filters Grid */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
          <div>
            <label className="block font-ui text-[11px] uppercase tracking-wider text-[#68766F] font-semibold mb-1">
              {t("search_location")}
            </label>
            <select
              aria-label={t("search_location")}
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm text-[#14251F]"
            >
              <option value="all">{t("search_all_locations")}</option>
              {BRAND_CONFIG.SERVICE_LOCATIONS.map((loc) => (
                <option key={loc} value={loc.toLowerCase().replace(/\s+/g, "-")}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-ui text-[11px] uppercase tracking-wider text-[#68766F] font-semibold mb-1">
              {t("search_type")}
            </label>
            <select
              aria-label={t("search_type")}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm text-[#14251F]"
            >
              <option value="all">{t("search_all_types")}</option>
              {BRAND_CONFIG.PROPERTY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-ui text-[11px] uppercase tracking-wider text-[#68766F] font-semibold mb-1">
              {t("search_min_budget")}
            </label>
            <select
              aria-label={t("search_min_budget")}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm text-[#14251F]"
            >
              <option value="">No Minimum</option>
              <option value="2000000">₹20 Lakh</option>
              <option value="3500000">₹35 Lakh</option>
              <option value="5000000">₹50 Lakh</option>
              <option value="7500000">₹75 Lakh</option>
              <option value="10000000">₹1 Crore</option>
            </select>
          </div>

          <div>
            <label className="block font-ui text-[11px] uppercase tracking-wider text-[#68766F] font-semibold mb-1">
              {t("search_max_budget")}
            </label>
            <select
              aria-label={t("search_max_budget")}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm text-[#14251F]"
            >
              <option value="">No Maximum</option>
              <option value="4500000">₹45 Lakh</option>
              <option value="6000000">₹60 Lakh</option>
              <option value="8000000">₹80 Lakh</option>
              <option value="15000000">₹1.5 Crore</option>
              <option value="30000000">₹3 Crore</option>
            </select>
          </div>

          <div>
            <label className="block font-ui text-[11px] uppercase tracking-wider text-[#68766F] font-semibold mb-1">
              {t("search_bedrooms")}
            </label>
            <select
              aria-label={t("search_bedrooms")}
              disabled={category === "Open Plots" || mode === "plot"}
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm text-[#14251F] disabled:opacity-50"
            >
              <option value="all">Any BHK</option>
              <option value="2">2+ BHK</option>
              <option value="3">3+ BHK</option>
              <option value="4">4+ BHK</option>
            </select>
          </div>

          <div>
            <label className="block font-ui text-[11px] uppercase tracking-wider text-[#68766F] font-semibold mb-1">
              {t("search_status")}
            </label>
            <select
              aria-label={t("search_status")}
              value={constructionStatus}
              onChange={(e) => setConstructionStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm text-[#14251F]"
            >
              <option value="all">All Statuses</option>
              <option value="ready_to_move">Ready to Move</option>
              <option value="under_construction">Under Construction</option>
              <option value="land_parcel">Open Land / Plots</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#123C32] text-white hover:bg-[#0B1512] font-ui text-sm font-semibold transition-colors min-h-[44px]"
          >
            <Search className="w-4 h-4 text-[#D9F36B]" />
            <span>{t("search_submit")}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
