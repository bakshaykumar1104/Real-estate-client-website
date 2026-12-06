import React, { Suspense } from "react";
import type { Metadata } from "next";
import { EmiCalculator } from "@/components/calculators/EmiCalculator";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const metadata: Metadata = {
  title: "Home Loan EMI Estimator & Assistance",
  description:
    "Calculate illustrative monthly home loan EMIs and connect with AK Groups & Finance for documentation coordination.",
};

export default async function HomeLoansPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const priceParam = typeof sp.price === "string" ? Number(sp.price) : 6000000;
  const initialPrice = Number.isFinite(priceParam) && priceParam >= 500000 ? priceParam : 6000000;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 space-y-12">
      <div className="max-w-3xl space-y-3 border-b border-[#123C32]/12 pb-6">
        <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
          Financial Planning &amp; Coordination
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#14251F]">
          Home Loan EMI Estimator &amp; Documentation Support
        </h1>
        <p className="text-sm sm:text-base text-[#68766F] leading-relaxed">
          Explore monthly repayment scenarios across down payments, interest rates, and tenures. We coordinate bank documentation checklists and loan applications alongside property discovery—subject always to lender underwriting and sanction policies.
        </p>
      </div>

      <Suspense fallback={<div>Loading calculator...</div>}>
        <EmiCalculator initialPriceInr={initialPrice} />
      </Suspense>

      <section
        id="loan-enquiry"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-white border border-[#123C32]/15 rounded-2xl p-6 sm:p-10"
      >
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-editorial text-3xl font-semibold text-[#14251F]">
            Request Home Loan Coordination
          </h2>
          <p className="text-sm text-[#68766F] leading-relaxed">
            Share your tentative property budget and preferred Visakhapatnam locality. Our team assists with assembling standard property and KYC paperwork for bank assessment.
          </p>
          <ul className="text-xs font-ui text-[#14251F] space-y-2 pt-2">
            <li>• Salaried, self-employed, and NRI borrower guidance</li>
            <li>• Property technical &amp; legal file coordination</li>
            <li>• Transparent notice: Loan sanction is not guaranteed and rests solely with the bank</li>
          </ul>
        </div>
        <div className="lg:col-span-7">
          <EnquiryForm formType="home_loan" />
        </div>
      </section>
    </div>
  );
}
