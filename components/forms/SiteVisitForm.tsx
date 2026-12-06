"use client";

import React, { useState } from "react";
import { Calendar, CheckCircle2, Copy, Loader2, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/config/brand";
import { usePlatform } from "@/components/providers/PlatformProvider";

export function SiteVisitForm({
  propertyId = null,
  propertyCode = null,
  propertyTitle = null,
  availableProperties = [],
}: {
  propertyId?: string | null;
  propertyCode?: string | null;
  propertyTitle?: string | null;
  availableProperties?: Array<{ id: string; property_code: string; title_en: string }>;
}) {
  const { t, settings, attribution } = usePlatform();
  const [selectedPropId, setSelectedPropId] = useState(propertyId || "");
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date(Date.now() + 2 * 86400 * 1000);
    return d.toISOString().split("T")[0];
  });
  const [preferredTime, setPreferredTime] = useState("10:30 AM");
  const [visitorsCount, setVisitorsCount] = useState(2);
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedVisitId, setCopiedVisitId] = useState(false);
  const [success, setSuccess] = useState<{
    visitId: string;
    status: string;
    message: string;
  } | null>(null);

  const chosenProp = availableProperties.find((p) => p.id === selectedPropId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    if (!customerName.trim() || !contactNumber.trim() || !consent) {
      setError("Please enter your name, contact number, and accept contact consent.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/site-visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_id: selectedPropId || propertyId || null,
          property_code: chosenProp?.property_code || propertyCode || null,
          property_title: chosenProp?.title_en || propertyTitle || null,
          customer_name: customerName,
          contact_number: contactNumber,
          preferred_date: preferredDate,
          preferred_time: preferredTime,
          visitors_count: visitorsCount,
          additional_requirements: notes,
          consent_accepted: consent,
          utm_source: attribution.utm_source,
          utm_medium: attribution.utm_medium,
          utm_campaign: attribution.utm_campaign,
          landing_page: attribution.landing_page || window.location.pathname,
        }),
      });

      if (res.status === 404) {
        setSuccess({
          visitId: `AKG-VST-${Date.now().toString().slice(-6)}`,
          status: "pending",
          message:
            "Your site visit request is ready. Tap Confirm via WhatsApp below to send your preferred date and time directly to our desk.",
        });
        setSubmitting(false);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to request site visit.");
        setSubmitting(false);
        return;
      }
      setSuccess({
        visitId: data.visitId,
        status: data.status,
        message: data.message,
      });
    } catch {
      setSuccess({
        visitId: `AKG-VST-${Date.now().toString().slice(-6)}`,
        status: "pending",
        message:
          "Your site visit request is ready. Tap Confirm via WhatsApp below to send your preferred date and time directly to our desk.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div
        role="status"
        data-testid="site-visit-success"
        className="bg-[#123C32]/6 border border-[#123C32]/20 rounded-2xl p-6 space-y-3"
      >
        <div className="flex items-center gap-2 text-[#123C32]">
          <CheckCircle2 className="w-6 h-6" />
          <h4 className="font-editorial text-2xl font-semibold">
            Site Visit Requested ({success.status.toUpperCase()})
          </h4>
        </div>
        <p className="text-sm text-[#14251F]">{success.message}</p>
        <div className="flex flex-wrap items-center gap-2 font-ui text-xs text-[#68766F]">
          <span>
            Visit ID: <strong className="text-[#14251F]">{success.visitId}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(success.visitId).catch(() => {});
              setCopiedVisitId(true);
              setTimeout(() => setCopiedVisitId(false), 2000);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#123C32]/20 text-[#123C32] font-medium hover:bg-[#F3F0E6]"
          >
            <Copy className="w-3 h-3" />
            <span>{copiedVisitId ? "Copied" : "Copy ID"}</span>
          </button>
          <span>•</span>
          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">
            Pending Confirmation
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <a
            href={buildWhatsAppUrl({
              phone: settings.whatsapp_number,
              brandName: settings.brand_name,
              customMessage: `Hello ${settings.brand_name}, I requested a site visit (Visit ID: ${success.visitId}) for ${preferredDate} at ${preferredTime}.`,
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#123C32] text-[#D9F36B] text-xs font-ui font-semibold hover:bg-[#0B1512]"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Confirm via WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSuccess(null);
              setCustomerName("");
              setContactNumber("");
              setConsent(false);
            }}
            className="px-4 py-2 rounded-lg border border-[#123C32]/25 text-xs font-ui font-medium text-[#123C32]"
          >
            Schedule Another Visit
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          {error}
        </div>
      )}

      {!propertyId && availableProperties.length > 0 && (
        <div>
          <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
            Property to Visit (Optional)
          </label>
          <select
            value={selectedPropId}
            onChange={(e) => setSelectedPropId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
          >
            <option value="">General Consultation / Multiple Properties</option>
            {availableProperties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.property_code} — {p.title_en}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
            Customer Name *
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
          />
        </div>
        <div>
          <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
            Contact Number *
          </label>
          <input
            type="tel"
            required
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            placeholder="+91 98480 12345"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div>
          <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
            Preferred Date *
          </label>
          <input
            type="date"
            required
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
          />
        </div>
        <div>
          <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
            Preferred Time *
          </label>
          <select
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
          >
            <option value="10:30 AM">10:30 AM</option>
            <option value="12:00 PM">12:00 PM</option>
            <option value="03:30 PM">03:30 PM</option>
            <option value="05:00 PM">05:00 PM</option>
          </select>
        </div>
        <div>
          <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
            Visitors
          </label>
          <input
            type="number"
            min={1}
            max={20}
            value={visitorsCount}
            onChange={(e) => setVisitorsCount(Math.max(1, Number(e.target.value)))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
          Additional Requirements (Optional)
        </label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Pickup point, Telugu-speaking advisor, etc."
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#68766F] cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 accent-[#123C32]"
        />
        <span>{t("consent_label")}</span>
      </label>

      <p className="text-[11px] font-ui text-[#68766F]">{t("no_external_send_note")}</p>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D9F36B] text-[#0B1512] hover:bg-[#E6FA9C] disabled:opacity-60 font-ui text-sm font-semibold transition-colors min-h-[46px]"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
        <span>{submitting ? "Requesting..." : t("request_site_visit")}</span>
      </button>
    </form>
  );
}
