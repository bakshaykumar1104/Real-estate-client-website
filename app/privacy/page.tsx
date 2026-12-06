import React from "react";
import type { Metadata } from "next";
import { BRAND_CONFIG, formatPhoneHref } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Learn how ${BRAND_CONFIG.BRAND_FULL_NAME} handles enquiry details, cookies, and owner confidentiality.`,
};

export default function PrivacyPage() {
  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16 space-y-6">
      <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#14251F]">
        Privacy Policy
      </h1>
      <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 sm:p-10 space-y-5 text-sm text-[#14251F]/85 leading-relaxed">
        <p>
          <strong>{BRAND_CONFIG.BRAND_FULL_NAME}</strong> respects visitor privacy and handles property enquiry details solely to respond to customer property requests, coordinate site visits, and manage owner listing reviews.
        </p>
        <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
          1. Information We Collect
        </h2>
        <p>
          When you submit an enquiry, site visit request, or owner property submission, we record your supplied contact details, preferred language, property interest, and optional campaign parameters (UTM tags) with your explicit consent.
        </p>
        <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
          2. Private Pricing &amp; Owner Confidentiality
        </h2>
        <p>
          Properties configured as &ldquo;Price on Request&rdquo; do not expose internal asking figures publicly. Owner phone numbers, email addresses, and internal staff notes are kept strictly restricted from public pages and APIs.
        </p>
        <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
          3. Cookies &amp; Analytics Consent
        </h2>
        <p>
          Essential cookies support session security and language preference. Optional marketing pixels (such as Meta Pixel or Google Analytics) stay disabled unless explicitly configured and consented to by you.
        </p>
        <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
          4. Contact for Data Requests
        </h2>
        <p>
          To update or remove your enquiry data, write to{" "}
          <a href={`mailto:${BRAND_CONFIG.CONTACT_EMAIL}`} className="text-[#123C32] underline">
            {BRAND_CONFIG.CONTACT_EMAIL}
          </a>{" "}
          or call{" "}
          <a href={formatPhoneHref(BRAND_CONFIG.CONTACT_PHONE)} className="text-[#123C32] underline">
            {BRAND_CONFIG.CONTACT_PHONE}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
