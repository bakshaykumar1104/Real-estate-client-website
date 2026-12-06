"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, ShieldAlert, Upload } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

export default function SellPropertyPage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [propertyType, setPropertyType] = useState("Apartments");
  const [listingIntent, setListingIntent] = useState<"buy" | "rent">("buy");
  const [propertyLocation, setPropertyLocation] = useState("");
  const [expectedPrice, setExpectedPrice] = useState("");
  const [plotArea, setPlotArea] = useState("");
  const [builtUpArea, setBuiltUpArea] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [facing, setFacing] = useState("");
  const [description, setDescription] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ id: string; status: string; message: string } | null>(
    null
  );

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setError(null);
    setUploading(true);

    try {
      const nextUrls: string[] = [];
      for (const file of Array.from(files).slice(0, 4)) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error("Only JPEG, PNG, and WebP photos are accepted.");
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error("Each photo must be under 5 MB.");
        }
        const fd = new FormData();
        fd.append("file", file);
        fd.append("scope", "owner_submission");
        const res = await fetch("/api/uploads", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");
        nextUrls.push(data.url);
      }
      setImageUrls((prev) => [...prev, ...nextUrls].slice(0, 8));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/owner-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          property_type: propertyType,
          listing_intent: listingIntent,
          property_location: propertyLocation,
          expected_price: expectedPrice,
          plot_area_sqyd: plotArea ? Number(plotArea) : null,
          built_up_area_sqft: builtUpArea ? Number(builtUpArea) : null,
          bedrooms: bedrooms ? Number(bedrooms) : null,
          facing: facing || null,
          description,
          additional_info: additionalInfo,
          image_urls: imageUrls,
          consent_accepted: consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please review all required fields.");
        setSubmitting(false);
        return;
      }
      setSuccess({
        id: data.id,
        status: data.status,
        message: data.message,
      });
    } catch {
      setError("Network error submitting property.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 space-y-10">
      <div className="space-y-3 border-b border-[#123C32]/12 pb-6">
        <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
          Owner Listing Intake
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#14251F]">
          Sell or Lease Your Property With Us
        </h1>
        <p className="text-sm sm:text-base text-[#68766F] max-w-2xl leading-relaxed">
          Share basic details and photographs of your flat, independent house, plot, or commercial space. Every owner submission goes to our moderation queue for review before publication.
        </p>
      </div>

      <div className="bg-[#123C32]/6 border border-[#123C32]/20 rounded-2xl p-4 flex items-start gap-3 text-xs font-ui text-[#14251F]">
        <ShieldAlert className="w-5 h-5 text-[#123C32] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Privacy &amp; Document Safety Notice:</strong> Do not upload sensitive personal identity documents, Aadhaar/PAN scans, or original sale deeds through this public form. Our advisory team will verify ownership records securely in person during review.
        </p>
      </div>

      {success ? (
        <div
          role="status"
          data-testid="owner-submission-success"
          className="bg-white border border-[#123C32]/20 rounded-2xl p-8 space-y-4 shadow-sm"
        >
          <div className="flex items-center gap-3 text-[#123C32]">
            <CheckCircle2 className="w-7 h-7" />
            <h2 className="font-editorial text-3xl font-semibold">
              Property Submitted for Moderation Review
            </h2>
          </div>
          <p className="text-sm text-[#14251F] leading-relaxed">{success.message}</p>
          <p className="font-ui text-xs text-[#68766F]">
            Submission ID: <strong className="text-[#14251F]">{success.id}</strong> • Queue Status:{" "}
            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold uppercase">
              {success.status.replace(/_/g, " ")}
            </span>
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#123C32]/15 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm"
        >
          {error && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                Owner Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98480 12345"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                Property Type *
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm bg-white"
              >
                {BRAND_CONFIG.PROPERTY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                Sale or Rent *
              </label>
              <select
                value={listingIntent}
                onChange={(e) => setListingIntent(e.target.value as "buy" | "rent")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm bg-white"
              >
                <option value="buy">For Sale</option>
                <option value="rent">For Rent / Lease</option>
              </select>
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                Expected Price *
              </label>
              <input
                type="text"
                required
                value={expectedPrice}
                onChange={(e) => setExpectedPrice(e.target.value)}
                placeholder="e.g. ₹62 Lakh"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Property Location / Neighborhood *
            </label>
            <input
              type="text"
              required
              value={propertyLocation}
              onChange={(e) => setPropertyLocation(e.target.value)}
              placeholder="e.g. Sri Nagar, Gajuwaka, Visakhapatnam"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                Plot Area (Sq.Yds)
              </label>
              <input
                type="number"
                value={plotArea}
                onChange={(e) => setPlotArea(e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                Built-up (Sq.Ft)
              </label>
              <input
                type="number"
                value={builtUpArea}
                onChange={(e) => setBuiltUpArea(e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                Bedrooms (BHK)
              </label>
              <input
                type="number"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                Facing
              </label>
              <select
                value={facing}
                onChange={(e) => setFacing(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm bg-white"
              >
                <option value="">Select</option>
                <option value="East">East</option>
                <option value="North">North</option>
                <option value="North-East">North-East</option>
                <option value="West">West</option>
                <option value="South">South</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Property Description *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe floor level, parking, water availability, road width, and nearby landmarks..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <label className="block font-ui text-xs font-semibold text-[#14251F]">
              Property Photos (JPEG / PNG / WebP, max 5 MB each)
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#123C32]/25 rounded-2xl p-6 cursor-pointer hover:bg-[#F3F0E6] transition-colors">
              <Upload className="w-6 h-6 text-[#123C32] mb-2" />
              <span className="font-ui text-xs font-medium text-[#14251F]">
                {uploading ? "Uploading images..." : "Click to choose property images"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
            {imageUrls.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {imageUrls.map((url) => (
                  <span
                    key={url}
                    className="px-3 py-1 rounded-lg bg-[#F3F0E6] border border-[#123C32]/15 font-ui text-xs text-[#123C32]"
                  >
                    Uploaded: {url.split("/").pop()}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Additional Information (Optional)
            </label>
            <input
              type="text"
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Preferred call timings or inspection availability"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#68766F] cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-[#123C32]"
            />
            <span>
              I confirm I am authorized to submit this property for moderation review and agree to be contacted by AK Groups &amp; Finance.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || uploading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#123C32] text-white hover:bg-[#0B1512] disabled:opacity-60 font-ui text-sm font-semibold min-h-[48px]"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? "Submitting to Queue..." : "Submit Property for Review"}</span>
          </button>
        </form>
      )}
    </div>
  );
}
