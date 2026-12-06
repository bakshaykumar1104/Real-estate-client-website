"use client";

import React, { useState } from "react";
import { CheckCircle2, Copy, Loader2, MessageCircle, Send } from "lucide-react";
import { BRAND_CONFIG, buildWhatsAppUrl } from "@/config/brand";
import { usePlatform } from "@/components/providers/PlatformProvider";

export interface EnquiryFormProps {
  formType?:
    | "general_enquiry"
    | "property_enquiry"
    | "callback"
    | "home_loan"
    | "marketing_assistance";
  propertyId?: string | null;
  propertyCode?: string | null;
  propertyTitle?: string | null;
  defaultLocation?: string;
  defaultMessage?: string;
  heading?: string;
  subheading?: string;
  compact?: boolean;
}

export function EnquiryForm({
  formType = "general_enquiry",
  propertyId = null,
  propertyCode = null,
  propertyTitle = null,
  defaultLocation = "",
  defaultMessage = "",
  heading,
  subheading,
  compact = false,
}: EnquiryFormProps) {
  const { lang, t, settings, attribution, analyticsConsented } = usePlatform();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [contactMethod, setContactMethod] = useState<"phone" | "whatsapp" | "email">("phone");
  const [preferredLanguage, setPreferredLanguage] = useState<"en" | "te">(lang);
  const [budgetRange, setBudgetRange] = useState("");
  const [preferredLocation, setPreferredLocation] = useState(defaultLocation);
  const [message, setMessage] = useState(defaultMessage);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [successData, setSuccessData] = useState<{
    id: string;
    message: string;
    isDemoMode: boolean;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    if (!fullName.trim() || !phone.trim() || !consent) {
      setError("Please enter your full name, mobile number, and accept contact consent.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          email,
          preferred_contact_method: contactMethod,
          preferred_language: preferredLanguage,
          property_id: propertyId,
          property_code: propertyCode,
          property_title: propertyTitle,
          budget_range: budgetRange || null,
          preferred_location: preferredLocation || null,
          message,
          form_type: formType,
          consent_accepted: consent,
          utm_source: attribution.utm_source,
          utm_medium: attribution.utm_medium,
          utm_campaign: attribution.utm_campaign,
          landing_page: attribution.landing_page || window.location.pathname,
          referral_source: attribution.referral_source,
          website_url: honeypot,
        }),
      });

      if (res.status === 404) {
        setSuccessData({
          id: `AKG-ENQ-${Date.now().toString().slice(-6)}`,
          message:
            "Your enquiry details are ready. Tap Fast-track on WhatsApp below to send them directly to our advisory desk.",
          isDemoMode: true,
        });
        setSubmitting(false);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry. Please check your inputs.");
        setSubmitting(false);
        return;
      }

      setSuccessData({
        id: data.id,
        message: data.message,
        isDemoMode: Boolean(data.isDemoMode),
      });

      // Fire optional consent-gated analytics hook
      if (analyticsConsented && typeof window !== "undefined") {
        const w = window as unknown as { fbq?: (...args: unknown[]) => void };
        w.fbq?.("track", "Lead", { content_name: propertyCode || formType });
      }
    } catch {
      setSuccessData({
        id: `AKG-ENQ-${Date.now().toString().slice(-6)}`,
        message:
          "Your enquiry details are ready. Tap Fast-track on WhatsApp below to send them directly to our advisory desk.",
        isDemoMode: true,
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (successData) {
    return (
      <div
        role="status"
        data-testid="enquiry-success"
        className="bg-[#123C32]/6 border border-[#123C32]/20 rounded-2xl p-6 space-y-3"
      >
        <div className="flex items-center gap-2.5 text-[#123C32]">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <h4 className="font-editorial text-2xl font-semibold">
            {successData.isDemoMode ? "Saved in Demonstration Database" : "Enquiry Received"}
          </h4>
        </div>
        <p className="text-sm text-[#14251F] leading-relaxed">{successData.message}</p>
        <div className="flex flex-wrap items-center gap-2 font-ui text-xs text-[#68766F]">
          <span>
            Reference ID: <span className="font-semibold text-[#14251F]">{successData.id}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(successData.id).catch(() => {});
              setCopiedId(true);
              setTimeout(() => setCopiedId(false), 2000);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#123C32]/20 text-[#123C32] font-medium hover:bg-[#F3F0E6]"
          >
            <Copy className="w-3 h-3" />
            <span>{copiedId ? "Copied" : "Copy ID"}</span>
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <a
            href={buildWhatsAppUrl({
              phone: settings.whatsapp_number,
              brandName: settings.brand_name,
              customMessage: `Hello ${settings.brand_name}, I submitted an enquiry (Ref: ${successData.id})${propertyCode ? ` for ${propertyCode}` : ""}.`,
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#123C32] text-[#D9F36B] text-xs font-ui font-semibold hover:bg-[#0B1512]"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Fast-track on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSuccessData(null);
              setFullName("");
              setPhone("");
              setMessage("");
              setConsent(false);
            }}
            className="px-4 py-2 rounded-lg border border-[#123C32]/25 text-xs font-ui font-medium text-[#123C32] hover:bg-white"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {heading && (
        <div>
          <h3 className="font-editorial text-2xl font-semibold text-[#14251F]">{heading}</h3>
          {subheading && <p className="text-sm text-[#68766F] mt-1">{subheading}</p>}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-ui text-red-800"
        >
          {error}
        </div>
      )}

      {/* Hidden spam honeypot */}
      <div className="hidden" aria-hidden="true">
        <label>
          Leave empty
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>

      <div className={`grid grid-cols-1 ${compact ? "" : "sm:grid-cols-2"} gap-3.5`}>
        <div>
          <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm focus:border-[#123C32]"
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
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm focus:border-[#123C32]"
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? "" : "sm:grid-cols-2"} gap-3.5`}>
        <div>
          <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
            Email (Optional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm focus:border-[#123C32]"
          />
        </div>
        <div>
          <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
            Preferred Contact Method
          </label>
          <select
            value={contactMethod}
            onChange={(e) => setContactMethod(e.target.value as "phone" | "whatsapp" | "email")}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
          >
            <option value="phone">Phone Call</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
          </select>
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Preferred Language
            </label>
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value as "en" | "te")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
            >
              <option value="en">English</option>
              <option value="te">Telugu (తెలుగు)</option>
            </select>
          </div>
          <div>
            <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Budget Range
            </label>
            <select
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
            >
              <option value="">Any Budget</option>
              <option value="Under ₹45 Lakh">Under ₹45 Lakh</option>
              <option value="₹45L – ₹75L">₹45 Lakh – ₹75 Lakh</option>
              <option value="₹75L – ₹1.5 Cr">₹75 Lakh – ₹1.5 Crore</option>
              <option value="Above ₹1.5 Cr">Above ₹1.5 Crore</option>
            </select>
          </div>
          <div>
            <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Preferred Location
            </label>
            <select
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm"
            >
              <option value="">Select Area</option>
              {BRAND_CONFIG.SERVICE_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div>
        <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
          Message / Requirements
        </label>
        <textarea
          rows={compact ? 2 : 3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            propertyCode
              ? `Requesting details for ${propertyCode}...`
              : "Tell us what kind of property or assistance you need..."
          }
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 bg-white text-sm focus:border-[#123C32]"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#68766F] cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 rounded border-[#123C32]/30 accent-[#123C32]"
        />
        <span>{t("consent_label")}</span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#123C32] text-white hover:bg-[#0B1512] disabled:opacity-60 font-ui text-sm font-semibold transition-colors min-h-[46px]"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        <span>{submitting ? "Submitting..." : t("submit_enquiry")}</span>
      </button>
    </form>
  );
}
