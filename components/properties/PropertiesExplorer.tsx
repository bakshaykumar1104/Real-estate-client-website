"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LayoutGrid,
  List,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { PropertyMap } from "@/components/maps/PropertyMap";
import type { PropertySearchResult } from "@/lib/db/repository";

export function PropertiesExplorer({
  initialResult,
  lockedLocalitySlug,
  pageTitle,
  pageSubtitle,
}: {
  initialResult: PropertySearchResult;
  lockedLocalitySlug?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [result, setResult] = useState<PropertySearchResult>(initialResult);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list" | "map">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filter state synced with URL query params
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [intent, setIntent] = useState(searchParams.get("intent") || "all");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [locality, setLocality] = useState(lockedLocalitySlug || searchParams.get("locality") || "all");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [bedrooms, setBedrooms] = useState(searchParams.get("bedrooms") || "");
  const [bathrooms, setBathrooms] = useState(searchParams.get("bathrooms") || "");
  const [minArea, setMinArea] = useState(searchParams.get("minArea") || "");
  const [facing, setFacing] = useState(searchParams.get("facing") || "all");
  const [furnishing, setFurnishing] = useState(searchParams.get("furnishing") || "all");
  const [constructionStatus, setConstructionStatus] = useState(
    searchParams.get("constructionStatus") || "all"
  );
  const [transactionType, setTransactionType] = useState(searchParams.get("transactionType") || "all");
  const [parking, setParking] = useState(searchParams.get("parking") === "true");
  const [lift, setLift] = useState(searchParams.get("lift") === "true");
  const [balcony, setBalcony] = useState(searchParams.get("balcony") === "true");
  const [loanAssistance, setLoanAssistance] = useState(searchParams.get("loanAssistance") === "true");
  const [sort, setSort] = useState(searchParams.get("sort") || "featured");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const isPlotCategory = category === "Open Plots" || intent === "plot";

  function buildParams(overridePage?: number): URLSearchParams {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (intent !== "all") p.set("intent", intent);
    if (category !== "all") p.set("category", category);
    if (!lockedLocalitySlug && locality !== "all") p.set("locality", locality);
    if (lockedLocalitySlug) p.set("locality", lockedLocalitySlug);
    if (minPrice) p.set("minPrice", minPrice);
    if (maxPrice) p.set("maxPrice", maxPrice);
    if (!isPlotCategory) {
      if (bedrooms) p.set("bedrooms", bedrooms);
      if (bathrooms) p.set("bathrooms", bathrooms);
      if (furnishing !== "all") p.set("furnishing", furnishing);
      if (lift) p.set("lift", "true");
      if (balcony) p.set("balcony", "true");
    }
    if (minArea) p.set("minArea", minArea);
    if (facing !== "all") p.set("facing", facing);
    if (constructionStatus !== "all") p.set("constructionStatus", constructionStatus);
    if (transactionType !== "all") p.set("transactionType", transactionType);
    if (parking) p.set("parking", "true");
    if (loanAssistance) p.set("loanAssistance", "true");
    if (sort !== "featured") p.set("sort", sort);
    const pg = overridePage ?? page;
    if (pg > 1) p.set("page", String(pg));
    return p;
  }

  function filterAndSortLocally(overrideSort?: string, overridePage = 1): PropertySearchResult {
    const activeSort = overrideSort ?? sort;
    const minP = minPrice ? Number(minPrice) : null;
    const maxP = maxPrice ? Number(maxPrice) : null;
    const minB = !isPlotCategory && bedrooms ? Number(bedrooms) : null;
    const minBath = !isPlotCategory && bathrooms ? Number(bathrooms) : null;
    const minA = minArea ? Number(minArea) : null;
    const query = q.trim().toLowerCase();

    const filtered = initialResult.items.filter((p) => {
      if (intent !== "all" && p.listing_intent !== intent) return false;
      if (category !== "all" && p.category !== category) return false;
      if (locality !== "all" && p.locality_slug !== locality) return false;
      if (minP !== null && (p.is_price_on_request || !p.price_inr || p.price_inr < minP)) return false;
      if (maxP !== null && (p.is_price_on_request || !p.price_inr || p.price_inr > maxP)) return false;
      if (minB !== null && (p.bedrooms === null || p.bedrooms < minB)) return false;
      if (minBath !== null && (p.bathrooms === null || p.bathrooms < minBath)) return false;
      if (minA !== null && ((p.built_up_area_sqft ?? p.plot_area_sqyd ?? 0) < minA)) return false;
      if (facing !== "all" && p.facing !== facing) return false;
      if (!isPlotCategory && furnishing !== "all" && p.furnishing !== furnishing) return false;
      if (constructionStatus !== "all" && p.construction_status !== constructionStatus) return false;
      if (transactionType !== "all" && p.transaction_type !== transactionType) return false;
      if (parking && p.parking_spaces <= 0) return false;
      if (!isPlotCategory && lift && !p.has_lift) return false;
      if (!isPlotCategory && balcony && !p.amenities.some((a) => a.toLowerCase().includes("balcony"))) {
        return false;
      }
      if (loanAssistance && !p.loan_assistance_available) return false;
      if (query) {
        const hay = `${p.property_code} ${p.title_en} ${p.locality} ${p.category} ${p.description_en}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (activeSort === "price_asc") {
        const pa = a.is_price_on_request ? Number.MAX_SAFE_INTEGER : (a.price_inr ?? Number.MAX_SAFE_INTEGER);
        const pb = b.is_price_on_request ? Number.MAX_SAFE_INTEGER : (b.price_inr ?? Number.MAX_SAFE_INTEGER);
        return pa - pb;
      }
      if (activeSort === "price_desc") {
        const pa = a.is_price_on_request ? -1 : (a.price_inr ?? -1);
        const pb = b.is_price_on_request ? -1 : (b.price_inr ?? -1);
        return pb - pa;
      }
      if (activeSort === "area_desc") {
        return (b.built_up_area_sqft ?? b.plot_area_sqyd ?? 0) - (a.built_up_area_sqft ?? a.plot_area_sqyd ?? 0);
      }
      if (activeSort === "newest") {
        return b.created_at.localeCompare(a.created_at);
      }
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });

    return {
      items: filtered,
      total: filtered.length,
      page: overridePage,
      pageSize: 100,
      totalPages: 1,
    };
  }

  async function applyFilters(overridePage = 1) {
    setPage(overridePage);
    const params = buildParams(overridePage);
    const basePath = lockedLocalitySlug ? `/properties/${lockedLocalitySlug}` : "/properties";
    const urlQuery = new URLSearchParams(params);
    if (lockedLocalitySlug) urlQuery.delete("locality");
    const qs = urlQuery.toString();
    router.replace(qs ? `${basePath}?${qs}` : basePath, { scroll: false });

    setError(null);
    setResult(filterAndSortLocally(sort, overridePage));
  }

  function resetAllFilters() {
    setQ("");
    setIntent("all");
    setCategory("all");
    if (!lockedLocalitySlug) setLocality("all");
    setMinPrice("");
    setMaxPrice("");
    setBedrooms("");
    setBathrooms("");
    setMinArea("");
    setFacing("all");
    setFurnishing("all");
    setConstructionStatus("all");
    setTransactionType("all");
    setParking(false);
    setLift(false);
    setBalcony(false);
    setLoanAssistance(false);
    setSort("featured");
    setPage(1);

    const basePath = lockedLocalitySlug ? `/properties/${lockedLocalitySlug}` : "/properties";
    router.replace(basePath, { scroll: false });
    setLoading(true);
    fetch(`/api/properties${lockedLocalitySlug ? `?locality=${lockedLocalitySlug}` : ""}`)
      .then((r) => r.json())
      .then((d) => setResult(d))
      .catch(() => setError("Failed to reset listings."))
      .finally(() => setLoading(false));
  }

  const [prevInitial, setPrevInitial] = useState(initialResult);
  if (initialResult !== prevInitial) {
    setPrevInitial(initialResult);
    setResult(initialResult);
  }

  const FilterControls = (
    <div className="space-y-4 text-sm font-ui">
      {/* Intent */}
      <div>
        <label className="block text-xs font-semibold text-[#14251F] mb-1">Listing Mode</label>
        <select
          aria-label="Listing Mode"
          value={intent}
          onChange={(e) => setIntent(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white"
        >
          <option value="all">All Modes</option>
          <option value="buy">Buy</option>
          <option value="rent">Rent</option>
          <option value="new_project">New Projects</option>
          <option value="plot">Open Plots</option>
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold text-[#14251F] mb-1">Property Category</label>
        <select
          aria-label="Property Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white"
        >
          <option value="all">All Categories</option>
          {BRAND_CONFIG.PROPERTY_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Locality */}
      {!lockedLocalitySlug && (
        <div>
          <label className="block text-xs font-semibold text-[#14251F] mb-1">Locality</label>
          <select
            aria-label="Locality"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white"
          >
            <option value="all">All Visakhapatnam Areas</option>
            {BRAND_CONFIG.SERVICE_LOCATIONS.map((loc) => (
              <option key={loc} value={loc.toLowerCase().replace(/\s+/g, "-")}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Budget Range */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#14251F] mb-1">Min Price (₹)</label>
          <input
            type="number"
            placeholder="e.g. 2500000"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#14251F] mb-1">Max Price (₹)</label>
          <input
            type="number"
            placeholder="e.g. 8000000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white text-xs"
          />
        </div>
      </div>

      {/* Applicable Residential Specs — hidden for Open Plots */}
      {!isPlotCategory && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#14251F] mb-1">Min Bedrooms</label>
              <select
                aria-label="Min Bedrooms"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white text-xs"
              >
                <option value="">Any</option>
                <option value="2">2+ BHK</option>
                <option value="3">3+ BHK</option>
                <option value="4">4+ BHK</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14251F] mb-1">Min Baths</label>
              <select
                aria-label="Min Bathrooms"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white text-xs"
              >
                <option value="">Any</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14251F] mb-1">Furnishing</label>
            <select
              aria-label="Furnishing"
              value={furnishing}
              onChange={(e) => setFurnishing(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white"
            >
              <option value="all">Any Furnishing</option>
              <option value="unfurnished">Unfurnished</option>
              <option value="semi_furnished">Semi-Furnished</option>
              <option value="fully_furnished">Fully Furnished</option>
            </select>
          </div>
        </>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#14251F] mb-1">Facing</label>
          <select
            aria-label="Facing Direction"
            value={facing}
            onChange={(e) => setFacing(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white text-xs"
          >
            <option value="all">Any</option>
            <option value="East">East</option>
            <option value="North">North</option>
            <option value="North-East">North-East</option>
            <option value="West">West</option>
            <option value="South">South</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#14251F] mb-1">Min Area (sq.ft)</label>
          <input
            type="number"
            placeholder="e.g. 1000"
            value={minArea}
            onChange={(e) => setMinArea(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#14251F] mb-1">Construction</label>
          <select
            aria-label="Construction Status"
            value={constructionStatus}
            onChange={(e) => setConstructionStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white text-xs"
          >
            <option value="all">All</option>
            <option value="ready_to_move">Ready to Move</option>
            <option value="under_construction">Under Construction</option>
            <option value="land_parcel">Land Parcel</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#14251F] mb-1">Transaction</label>
          <select
            aria-label="Transaction Type"
            value={transactionType}
            onChange={(e) => setTransactionType(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#123C32]/20 bg-white text-xs"
          >
            <option value="all">New &amp; Resale</option>
            <option value="new">New Property</option>
            <option value="resale">Resale</option>
            <option value="rental">Rental</option>
          </select>
        </div>
      </div>

      {/* Feature Checkboxes */}
      <div className="pt-2 border-t border-[#123C32]/10 space-y-2 text-xs">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={parking} onChange={(e) => setParking(e.target.checked)} className="accent-[#123C32]" />
          <span>Dedicated Parking</span>
        </label>
        {!isPlotCategory && (
          <>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={lift} onChange={(e) => setLift(e.target.checked)} className="accent-[#123C32]" />
              <span>Elevator / Lift Access</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={balcony} onChange={(e) => setBalcony(e.target.checked)} className="accent-[#123C32]" />
              <span>Balcony / Sit-out</span>
            </label>
          </>
        )}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={loanAssistance}
            onChange={(e) => setLoanAssistance(e.target.checked)}
            className="accent-[#123C32]"
          />
          <span>Loan Assistance Eligible</span>
        </label>
      </div>

      <div className="pt-3 flex gap-2">
        <button
          type="button"
          onClick={() => {
            applyFilters(1);
            setMobileFilterOpen(false);
          }}
          className="flex-1 px-4 py-2.5 rounded-xl bg-[#123C32] text-white font-semibold text-xs hover:bg-[#0B1512] min-h-[42px]"
        >
          Apply Filters
        </button>
        <button
          type="button"
          onClick={() => {
            resetAllFilters();
            setMobileFilterOpen(false);
          }}
          aria-label="Reset filters"
          className="px-3 py-2.5 rounded-xl border border-[#123C32]/20 text-[#14251F] hover:bg-[#F3F0E6] min-h-[42px]"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="properties-explorer max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#123C32]/12 pb-6">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
            Visakhapatnam Real Estate Catalog
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#14251F] mt-1">
            {pageTitle || "Explore Available Properties"}
          </h1>
          <p className="text-sm text-[#68766F] mt-2 max-w-2xl">
            {pageSubtitle ||
              "Filter apartments, independent houses, villas, open plots, and commercial listings across Visakhapatnam."}
          </p>
        </div>

        {/* Keyword search bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters(1);
          }}
          className="flex items-center gap-2 w-full md:w-80"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#68766F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search code, title, area..."
              aria-label="Search properties by keyword"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#123C32] text-white font-ui text-xs font-semibold min-h-[42px]"
          >
            Go
          </button>
        </form>
      </div>

      {/* Layout: Desktop Filter Sidebar + Results Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#123C32]/12 rounded-2xl p-5 sticky top-24">
          <div className="flex items-center justify-between border-b border-[#123C32]/10 pb-3 mb-4">
            <h2 className="font-ui text-sm font-semibold text-[#14251F]">Refine Inventory</h2>
            <button
              type="button"
              onClick={resetAllFilters}
              className="font-ui text-xs text-[#123C32] hover:underline"
            >
              Reset
            </button>
          </div>
          {FilterControls}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {/* Toolbar: Results Count + Mobile Filter Trigger + Sort + View Mode */}
          <div className="bg-white border border-[#123C32]/12 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#123C32] text-white font-ui text-xs font-semibold min-h-[40px]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>
              <p className="font-ui text-xs sm:text-sm text-[#68766F]">
                Showing <strong className="text-[#14251F]">{result.items.length}</strong> of{" "}
                <strong className="text-[#14251F]">{result.total}</strong> properties
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <select
                aria-label="Sort properties"
                value={sort}
                onChange={(e) => {
                  const nextSort = e.target.value;
                  setSort(nextSort);
                  const p = buildParams(1);
                  if (nextSort !== "featured") p.set("sort", nextSort);
                  else p.delete("sort");
                  const basePath = lockedLocalitySlug ? `/properties/${lockedLocalitySlug}` : "/properties";
                  const urlQuery = new URLSearchParams(p);
                  if (lockedLocalitySlug) urlQuery.delete("locality");
                  const qs = urlQuery.toString();
                  router.replace(qs ? `${basePath}?${qs}` : basePath, { scroll: false });

                  setError(null);
                  setResult(filterAndSortLocally(nextSort, 1));
                }}
                className="px-3 py-2 rounded-xl border border-[#123C32]/20 bg-[#F3F0E6] font-ui text-xs font-medium text-[#14251F]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Area: Largest First</option>
                <option value="updated">Recently Updated</option>
              </select>

              <div className="inline-flex rounded-xl border border-[#123C32]/15 bg-[#F3F0E6] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  className={`p-2 rounded-lg ${viewMode === "grid" ? "bg-white text-[#123C32] shadow-sm" : "text-[#68766F]"}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  className={`p-2 rounded-lg ${viewMode === "list" ? "bg-white text-[#123C32] shadow-sm" : "text-[#68766F]"}`}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("map")}
                  aria-label="Map view"
                  aria-pressed={viewMode === "map"}
                  className={`p-2 rounded-lg ${viewMode === "map" ? "bg-white text-[#123C32] shadow-sm" : "text-[#68766F]"}`}
                >
                  <MapIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900 flex items-center justify-between gap-4">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => applyFilters(page)}
                className="px-4 py-2 rounded-lg bg-red-800 text-white text-xs font-semibold"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-[#123C32]/10 h-96 animate-pulse"
                />
              ))}
            </div>
          ) : result.items.length === 0 ? (
            /* Empty State */
            <div className="bg-white border border-[#123C32]/15 rounded-2xl p-10 text-center space-y-4">
              <h3 className="font-editorial text-2xl font-semibold text-[#14251F]">
                No Properties Match These Exact Filters
              </h3>
              <p className="text-sm text-[#68766F] max-w-md mx-auto">
                Try clearing a budget cap or expanding the locality filter to explore additional available homes and plots.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123C32] text-white font-ui text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset All Filters
              </button>
            </div>
          ) : viewMode === "map" ? (
            <PropertyMap properties={result.items} heightClass="h-[520px]" />
          ) : (
            <div
              className={
                viewMode === "list"
                  ? "space-y-5"
                  : "grid grid-cols-1 md:grid-cols-2 gap-6"
              }
            >
              {result.items.map((prop) => (
                <PropertyCard key={prop.id} property={prop} layout={viewMode} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {result.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => applyFilters(pg)}
                  className={`w-10 h-10 rounded-xl font-ui text-xs font-semibold border ${
                    pg === result.page
                      ? "bg-[#123C32] text-white border-[#123C32]"
                      : "bg-white text-[#14251F] border-[#123C32]/15 hover:border-[#123C32]"
                  }`}
                >
                  {pg}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom-Sheet Filter Drawer */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property Filters"
          className="lg:hidden fixed inset-0 z-50 bg-black/60 flex items-end"
        >
          <div className="bg-[#F3F0E6] w-full max-h-[85vh] rounded-t-3xl p-6 overflow-y-auto space-y-4">
            <div className="w-12 h-1.5 bg-[#123C32]/20 rounded-full mx-auto" />
            <div className="flex items-center justify-between border-b border-[#123C32]/10 pb-3">
              <h3 className="font-editorial text-2xl font-semibold text-[#14251F]">Filter Properties</h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="p-2 rounded-lg hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterControls}
          </div>
        </div>
      )}
    </div>
  );
}

