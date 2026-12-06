"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  ExternalLink,
  Plus,
  Star,
  Upload,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { hasPermission } from "@/lib/auth/permissions";
import { formatInrCompact } from "@/lib/finance/emi";
import type { PropertyRecord, PropertyStatus, UserRole } from "@/types/domain";

export function AdminPropertiesPanel({
  properties,
  userRole,
  onRefresh,
}: {
  properties: PropertyRecord[];
  userRole: UserRole;
  onRefresh: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Form fields for Create / Edit
  const [titleEn, setTitleEn] = useState("");
  const [titleTe, setTitleTe] = useState("");
  const [descEn, setDescEn] = useState("");
  const [category, setCategory] = useState<string>("Apartments");
  const [listingIntent, setListingIntent] = useState<"buy" | "rent" | "new_project" | "plot">("buy");
  const [status, setStatus] = useState<PropertyStatus>("draft");
  const [locality, setLocality] = useState("Gajuwaka");
  const [addressSummary, setAddressSummary] = useState("Gajuwaka, Visakhapatnam");
  const [isPriceOnRequest, setIsPriceOnRequest] = useState(false);
  const [priceInr, setPriceInr] = useState("5500000");
  const [bedrooms, setBedrooms] = useState("3");
  const [bathrooms, setBathrooms] = useState("3");
  const [builtUpArea, setBuiltUpArea] = useState("1450");
  const [plotArea, setPlotArea] = useState("");
  const [facing, setFacing] = useState("East");
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>(["/properties/apartment-exterior.webp"]);
  const [featured, setFeatured] = useState(false);

  const canPublish = hasPermission(userRole, "properties:publish");
  const canCreate = hasPermission(userRole, "properties:create");
  const canEdit = hasPermission(userRole, "properties:edit");

  function openCreateForm() {
    setEditingId(null);
    setCreating(true);
    setTitleEn("");
    setTitleTe("");
    setDescEn("");
    setCategory("Apartments");
    setListingIntent("buy");
    setStatus("draft");
    setLocality("Gajuwaka");
    setAddressSummary("Sri Nagar, Gajuwaka, Visakhapatnam");
    setIsPriceOnRequest(false);
    setPriceInr("5500000");
    setBedrooms("3");
    setBathrooms("3");
    setBuiltUpArea("1450");
    setPlotArea("");
    setFacing("East");
    setOwnerName("");
    setOwnerPhone("");
    setInternalNotes("");
    setImageUrls(["/properties/apartment-exterior.webp"]);
    setFeatured(false);
  }

  function openEditForm(p: PropertyRecord) {
    setCreating(false);
    setEditingId(p.id);
    setTitleEn(p.title_en);
    setTitleTe(p.title_te);
    setDescEn(p.description_en);
    setCategory(p.category);
    setListingIntent(p.listing_intent);
    setStatus(p.status);
    setLocality(p.locality);
    setAddressSummary(p.address_summary);
    setIsPriceOnRequest(p.is_price_on_request);
    setPriceInr(p.price_inr !== null ? String(p.price_inr) : "");
    setBedrooms(p.bedrooms !== null ? String(p.bedrooms) : "");
    setBathrooms(p.bathrooms !== null ? String(p.bathrooms) : "");
    setBuiltUpArea(p.built_up_area_sqft !== null ? String(p.built_up_area_sqft) : "");
    setPlotArea(p.plot_area_sqyd !== null ? String(p.plot_area_sqyd) : "");
    setFacing(p.facing || "East");
    setOwnerName(p.owner_name || "");
    setOwnerPhone(p.owner_phone || "");
    setInternalNotes(p.internal_notes || "");
    setImageUrls(p.media.filter((m) => m.type === "image").map((m) => m.url));
    setFeatured(p.featured);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scope", "admin_media");
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setImageUrls((prev) => [...prev, data.url]);
      setFeedback("Image uploaded to gallery.");
    } else {
      setFeedback(data.error || "Upload failed.");
    }
  }

  function moveImage(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= imageUrls.length) return;
    const copy = [...imageUrls];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    setImageUrls(copy);
  }

  async function handleSaveProperty(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const localitySlug = locality.toLowerCase().replace(/\s+/g, "-");
    const payload = {
      title_en: titleEn,
      title_te: titleTe,
      description_en: descEn || `${category} located in ${locality}, Visakhapatnam.`,
      category,
      listing_intent: listingIntent,
      transaction_type: listingIntent === "rent" ? "rental" : "new",
      status,
      featured,
      is_demo_sample: false,
      is_verified_listing: false,
      city: "Visakhapatnam",
      locality,
      locality_slug: localitySlug,
      address_summary: addressSummary,
      latitude: 17.6868,
      longitude: 83.2185,
      hide_exact_coordinates: true,
      is_price_on_request: isPriceOnRequest,
      price_inr: priceInr ? Number(priceInr) : null,
      bedrooms: bedrooms ? Number(bedrooms) : null,
      bathrooms: bathrooms ? Number(bathrooms) : null,
      built_up_area_sqft: builtUpArea ? Number(builtUpArea) : null,
      plot_area_sqyd: plotArea ? Number(plotArea) : null,
      facing: facing || null,
      owner_name: ownerName || null,
      owner_phone: ownerPhone || null,
      internal_notes: internalNotes || null,
      image_urls: imageUrls,
    };

    const url = editingId ? `/api/admin/properties/${editingId}` : "/api/admin/properties";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Failed to save property.");
      return;
    }

    setCreating(false);
    setEditingId(null);
    setFeedback(`Saved ${data.property.property_code} (${data.property.status}).`);
    onRefresh();
  }

  async function quickStatusChange(id: string, nextStatus: PropertyStatus) {
    const res = await fetch(`/api/admin/properties/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Status update failed.");
      return;
    }
    setFeedback(`Updated status to ${nextStatus}.`);
    onRefresh();
  }

  async function toggleFeatured(p: PropertyRecord) {
    const res = await fetch(`/api/admin/properties/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !p.featured }),
    });
    if (res.ok) onRefresh();
  }

  async function duplicateProperty(id: string) {
    const res = await fetch(`/api/admin/properties/${id}`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setFeedback(`Duplicated as draft ${data.property.property_code}.`);
      onRefresh();
    }
  }

  const displayed =
    statusFilter === "all" ? properties : properties.filter((p) => p.status === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#14251F]">Property Inventory ({properties.length})</h2>
          <p className="text-xs text-[#68766F]">
            Manage drafts, published listings, gallery ordering, and private asking prices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter properties by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white text-xs font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="available">Available</option>
            <option value="under_negotiation">Under Negotiation</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
            <option value="rented">Rented</option>
            <option value="archived">Archived</option>
          </select>

          {canCreate && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123C32] text-white text-xs font-semibold hover:bg-[#0B1512]"
            >
              <Plus className="w-4 h-4 text-[#D9F36B]" />
              <span>Add Property</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div role="status" className="p-3 rounded-lg bg-[#123C32]/8 border border-[#123C32]/20 text-xs font-medium text-[#123C32]">
          {feedback}
        </div>
      )}

      {/* Create / Edit Property Drawer */}
      {(creating || editingId) && (
        <form
          onSubmit={handleSaveProperty}
          className="bg-white border border-[#123C32]/20 rounded-xl p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-[#123C32]/10 pb-3">
            <h3 className="text-lg font-bold text-[#14251F]">
              {editingId ? "Edit Property Record" : "Create New Property"}
            </h3>
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setEditingId(null);
              }}
              className="text-xs text-[#68766F] hover:text-[#14251F]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold mb-1">Property Title (English) *</label>
              <input
                type="text"
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g. North-Facing 3 BHK Flat in Gajuwaka"
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Property Title (Telugu)</label>
              <input
                type="text"
                value={titleTe}
                onChange={(e) => setTitleTe(e.target.value)}
                placeholder="తెలుగు శీర్షిక"
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
              >
                {BRAND_CONFIG.PROPERTY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Intent</label>
              <select
                value={listingIntent}
                onChange={(e) => setListingIntent(e.target.value as "buy" | "rent" | "new_project" | "plot")}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
              >
                <option value="buy">Buy</option>
                <option value="rent">Rent</option>
                <option value="new_project">New Project</option>
                <option value="plot">Plot</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Locality</label>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
              >
                {BRAND_CONFIG.SERVICE_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Listing Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
              >
                <option value="draft">Draft</option>
                {canPublish && <option value="published">Published</option>}
                {canPublish && <option value="available">Available</option>}
                <option value="under_negotiation">Under Negotiation</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
                <option value="rented">Rented</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Price (INR)</label>
              <input
                type="number"
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Bedrooms</label>
              <input
                type="number"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Built-up (sq.ft)</label>
              <input
                type="number"
                value={builtUpArea}
                onChange={(e) => setBuiltUpArea(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Plot (sq.yd)</label>
              <input
                type="number"
                value={plotArea}
                onChange={(e) => setPlotArea(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Facing</label>
              <select
                value={facing}
                onChange={(e) => setFacing(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
              >
                <option value="East">East</option>
                <option value="North">North</option>
                <option value="North-East">North-East</option>
                <option value="West">West</option>
                <option value="South">South</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs">
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={isPriceOnRequest}
                onChange={(e) => setIsPriceOnRequest(e.target.checked)}
                className="accent-[#123C32]"
              />
              <span>Price on Request (Hide asking price from public HTML/API/JSON-LD)</span>
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-[#123C32]"
              />
              <span>Feature on Homepage</span>
            </label>
          </div>

          <div className="text-xs">
            <label className="block font-semibold mb-1">Public Description *</label>
            <textarea
              rows={3}
              required
              value={descEn}
              onChange={(e) => setDescEn(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
            />
          </div>

          {/* Private Staff-Only Fields */}
          <div className="bg-[#F3F0E6] border border-[#123C32]/15 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-[#123C32] mb-1">Owner Name (Private)</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#123C32] mb-1">Owner Phone (Private)</label>
              <input
                type="text"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#123C32] mb-1">Internal Staff Notes</label>
              <input
                type="text"
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
              />
            </div>
          </div>

          {/* Gallery Ordering & Upload */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <label className="font-semibold">Gallery Images ({imageUrls.length})</label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#123C32]/25 cursor-pointer hover:bg-[#F3F0E6]">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Image</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
            <div className="space-y-1.5">
              {imageUrls.map((url, idx) => (
                <div key={`${url}-${idx}`} className="flex items-center justify-between gap-2 p-2 rounded bg-[#F3F0E6]">
                  <span className="truncate">{idx + 1}. {url}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveImage(idx, -1)} className="p-1 hover:bg-white rounded" title="Move up">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => moveImage(idx, 1)} className="p-1 hover:bg-white rounded" title="Move down">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-[#123C32] text-white text-xs font-semibold hover:bg-[#0B1512]"
          >
            {editingId ? "Save Changes" : "Create Property"}
          </button>
        </form>
      )}

      {/* Properties Table (Non-animated crisp data table) */}
      <div className="bg-white border border-[#123C32]/12 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-[#F3F0E6] border-b border-[#123C32]/10 text-[#68766F] uppercase">
            <tr>
              <th className="p-3.5">Code / Title</th>
              <th className="p-3.5">Area</th>
              <th className="p-3.5">Public Price</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Featured</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#123C32]/10">
            {displayed.map((p) => (
              <tr key={p.id} className="hover:bg-[#F3F0E6]/50">
                <td className="p-3.5">
                  <p className="font-semibold text-[#14251F]">{p.property_code}</p>
                  <p className="text-[#68766F] line-clamp-1 max-w-xs">{p.title_en}</p>
                </td>
                <td className="p-3.5">
                  <p className="font-medium text-[#14251F]">{p.locality}</p>
                  <p className="text-[#68766F]">{p.category}</p>
                </td>
                <td className="p-3.5">
                  {p.is_price_on_request ? (
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">
                      Price on Request {p.price_inr ? `(Int: ${formatInrCompact(p.price_inr)})` : ""}
                    </span>
                  ) : (
                    <span className="font-semibold text-[#123C32]">{formatInrCompact(p.price_inr)}</span>
                  )}
                </td>
                <td className="p-3.5">
                  <select
                    aria-label={`Change status for ${p.property_code}`}
                    value={p.status}
                    disabled={!canEdit}
                    onChange={(e) => quickStatusChange(p.id, e.target.value as PropertyStatus)}
                    className="px-2 py-1 rounded border border-[#123C32]/20 bg-white text-xs capitalize"
                  >
                    <option value="draft">Draft</option>
                    <option value="published" disabled={!canPublish}>Published</option>
                    <option value="available" disabled={!canPublish}>Available</option>
                    <option value="under_negotiation">Under Negotiation</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                    <option value="rented">Rented</option>
                    <option value="archived">Archived</option>
                  </select>
                </td>
                <td className="p-3.5">
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => toggleFeatured(p)}
                    aria-label="Toggle featured"
                    className={`p-1.5 rounded ${p.featured ? "text-[#D9F36B]" : "text-gray-300"}`}
                  >
                    <Star className={`w-4 h-4 ${p.featured ? "fill-current" : ""}`} />
                  </button>
                </td>
                <td className="p-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => openEditForm(p)}
                        className="p-1.5 rounded border border-[#123C32]/20 hover:bg-[#F3F0E6]"
                        title="Edit property"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canCreate && (
                      <button
                        type="button"
                        onClick={() => duplicateProperty(p.id)}
                        className="p-1.5 rounded border border-[#123C32]/20 hover:bg-[#F3F0E6]"
                        title="Duplicate as draft"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {p.status !== "archived" && hasPermission(userRole, "properties:archive") && (
                      <button
                        type="button"
                        onClick={() => quickStatusChange(p.id, "archived")}
                        className="p-1.5 rounded border border-[#123C32]/20 hover:bg-red-50 text-red-700"
                        title="Archive listing"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <Link
                      href={`/property/${p.slug}`}
                      target="_blank"
                      className="p-1.5 rounded border border-[#123C32]/20 hover:bg-[#F3F0E6]"
                      title="Open public view"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
