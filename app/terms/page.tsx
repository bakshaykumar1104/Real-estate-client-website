import React from "react";
import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms & Conditions and Property Disclaimers",
  description: `Terms of use, property verification disclaimers, and illustrative media notices for ${BRAND_CONFIG.BRAND_FULL_NAME}.`,
};

export default function TermsPage() {
  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16 space-y-6">
      <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#14251F]">
        Terms, Conditions &amp; Property Disclaimers
      </h1>
      <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 sm:p-10 space-y-5 text-sm text-[#14251F]/85 leading-relaxed">
        <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
          1. Information Accuracy &amp; Verification
        </h2>
        <p>
          Property measurements, prices, availability statuses, and visual materials displayed on this website by {BRAND_CONFIG.BRAND_FULL_NAME} are provided for discovery purposes. Prospective buyers must independently verify registered title deeds, encumbrance extracts, and municipal/authority approvals before executing agreements.
        </p>
        <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
          2. Illustrative Visuals &amp; Demonstration Listings
        </h2>
        <p>
          Listings marked <strong>Illustrative Sample</strong> or <strong>Demonstration Mode</strong> exist strictly to demonstrate platform capabilities and do not represent live available inventory or verified title certification.
        </p>
        <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
          3. Home Loan &amp; Financial Estimates
        </h2>
        <p>
          EMI calculator figures are illustrative mathematical estimates and do not constitute loan approval, interest rate commitment, or financial advice.
        </p>
        <h2 className="font-editorial text-2xl font-semibold text-[#14251F]">
          4. Owner Submissions
        </h2>
        <p>
          Properties submitted through the Sell Your Property portal enter an editorial moderation queue and are never published automatically without verification.
        </p>
      </div>
    </div>
  );
}
