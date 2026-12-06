"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, Info, Landmark } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { calculateHomeLoanEmi, formatInrFull } from "@/lib/finance/emi";
import { usePlatform } from "@/components/providers/PlatformProvider";

export function EmiCalculator({
  initialPriceInr = 6000000,
  propertyCode,
  propertyTitle,
  compact = false,
  onRequestLoanAssistance,
}: {
  initialPriceInr?: number;
  propertyCode?: string;
  propertyTitle?: string;
  compact?: boolean;
  onRequestLoanAssistance?: (summary: string) => void;
}) {
  const { lang } = usePlatform();
  const [propertyPrice, setPropertyPrice] = useState(Math.max(500000, initialPriceInr || 6000000));
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(8.65);
  const [tenureYears, setTenureYears] = useState(20);

  const downPaymentInr = Math.round((propertyPrice * downPaymentPercent) / 100);

  const result = useMemo(
    () =>
      calculateHomeLoanEmi({
        propertyPriceInr: propertyPrice,
        downPaymentInr,
        annualInterestRate: interestRate,
        tenureYears,
      }),
    [propertyPrice, downPaymentInr, interestRate, tenureYears]
  );

  const chartData = [
    { name: lang === "te" ? "అసలు మొత్తం" : "Principal Loan", value: result.loanAmountInr },
    { name: lang === "te" ? "మొత్తం వడ్డీ" : "Estimated Interest", value: result.totalInterestInr },
  ];

  const COLORS = ["#123C32", "#D9F36B"];

  const summaryText = `Property Budget: ${formatInrFull(propertyPrice)}, Down Payment: ${formatInrFull(downPaymentInr)} (${downPaymentPercent}%), Loan: ${formatInrFull(result.loanAmountInr)}, Rate: ${interestRate}% p.a., Tenure: ${tenureYears} yrs, Est. EMI: ${formatInrFull(result.monthlyEmiInr)}/mo.${propertyCode ? ` Ref: ${propertyCode}` : ""}`;

  return (
    <div
      data-testid="emi-calculator"
      className="bg-white border border-[#123C32]/15 rounded-2xl overflow-hidden shadow-[0_8px_30px_-14px_rgba(11,21,18,0.12)]"
    >
      <div className={`grid grid-cols-1 ${compact ? "lg:grid-cols-1" : "lg:grid-cols-12"}`}>
        {/* Inputs Panel */}
        <div className={`${compact ? "" : "lg:col-span-7"} p-6 sm:p-8 space-y-6`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#123C32]/8 text-[#123C32] flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-editorial text-2xl font-semibold text-[#14251F]">
                  {lang === "te" ? "గృహ రుణ EMI కాలిక్యులేటర్" : "Home Loan EMI Calculator"}
                </h3>
                {propertyTitle && (
                  <p className="font-ui text-xs text-[#68766F]">{propertyTitle}</p>
                )}
              </div>
            </div>
          </div>

          {/* Property Price */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm font-ui">
              <label htmlFor="emi-price-input" className="font-medium text-[#14251F]">
                {lang === "te" ? "ఆస్తి ధర (₹)" : "Property Price (INR)"}
              </label>
              <input
                id="emi-price-input"
                type="number"
                min={500000}
                max={200000000}
                step={100000}
                value={propertyPrice}
                onChange={(e) => setPropertyPrice(Math.max(0, Number(e.target.value)))}
                className="w-40 text-right px-3 py-1.5 rounded-lg border border-[#123C32]/20 font-semibold text-[#123C32] bg-[#F3F0E6]"
              />
            </div>
            <input
              aria-label="Property Price Slider"
              type="range"
              min={1000000}
              max={50000000}
              step={100000}
              value={Math.min(50000000, propertyPrice)}
              onChange={(e) => setPropertyPrice(Number(e.target.value))}
              className="w-full accent-[#123C32] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-ui text-[#68766F]">
              <span>₹10 L</span>
              <span>₹2.5 Cr</span>
              <span>₹5 Cr+</span>
            </div>
          </div>

          {/* Down Payment */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm font-ui">
              <label htmlFor="emi-down-slider" className="font-medium text-[#14251F]">
                {lang === "te" ? "డౌన్ పేమెంట్" : "Down Payment"} ({downPaymentPercent}%)
              </label>
              <span className="font-semibold text-[#123C32]">{formatInrFull(downPaymentInr)}</span>
            </div>
            <input
              id="emi-down-slider"
              type="range"
              min={10}
              max={60}
              step={5}
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="w-full accent-[#123C32] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-ui text-[#68766F]">
              <span>10%</span>
              <span>Loan Amount: {formatInrFull(result.loanAmountInr)}</span>
              <span>60%</span>
            </div>
          </div>

          {/* Interest Rate & Tenure Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-ui">
                <label htmlFor="emi-rate-input" className="font-medium text-[#14251F]">
                  {lang === "te" ? "వడ్డీ రేటు (%)" : "Interest Rate (% p.a.)"}
                </label>
                <input
                  id="emi-rate-input"
                  type="number"
                  min={0}
                  max={20}
                  step={0.05}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Math.max(0, Math.min(20, Number(e.target.value))))}
                  className="w-20 text-right px-2.5 py-1 rounded-lg border border-[#123C32]/20 font-semibold text-[#123C32] bg-[#F3F0E6]"
                />
              </div>
              <input
                aria-label="Interest Rate Slider"
                type="range"
                min={0}
                max={15}
                step={0.1}
                value={Math.min(15, interestRate)}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-[#123C32] cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-ui">
                <label htmlFor="emi-tenure-input" className="font-medium text-[#14251F]">
                  {lang === "te" ? "కాలపరిమితి (సం.)" : "Loan Tenure (Years)"}
                </label>
                <input
                  id="emi-tenure-input"
                  type="number"
                  min={1}
                  max={30}
                  step={1}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Math.max(1, Math.min(30, Number(e.target.value))))}
                  className="w-20 text-right px-2.5 py-1 rounded-lg border border-[#123C32]/20 font-semibold text-[#123C32] bg-[#F3F0E6]"
                />
              </div>
              <input
                aria-label="Loan Tenure Slider"
                type="range"
                min={5}
                max={30}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-[#123C32] cursor-pointer"
              />
            </div>
          </div>

          <p className="flex items-start gap-2 text-xs text-[#68766F] bg-[#F3F0E6] rounded-xl p-3 border border-[#123C32]/10">
            <Info className="w-4 h-4 text-[#123C32] shrink-0 mt-0.5" />
            <span>
              {lang === "te"
                ? "ఈ EMI లెక్కలు కేవలం అవగాహన కోసం మాత్రమే. అసలు వడ్డీ రేట్లు మరియు రుణ మంజూరు బ్యాంక్ నిబంధనలపై ఆధారపడి ఉంటాయి."
                : "All calculations are purely illustrative using the standard reducing-balance EMI formula. Actual interest rates, eligibility, and sanction terms depend solely on lending banks."}
            </span>
          </p>
        </div>

        {/* Output Summary & Visualization Panel (Dark Forest Card inspired by reference) */}
        <div
          className={`${compact ? "" : "lg:col-span-5"} bg-[#0B1512] text-white p-6 sm:p-8 flex flex-col justify-between gap-6`}
        >
          <div className="space-y-5">
            <div>
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[#D9F36B]">
                {lang === "te" ? "నెలవారీ అంచనా EMI" : "Estimated Monthly EMI"}
              </p>
              <p
                data-testid="emi-monthly-output"
                className="font-ui text-3xl sm:text-4xl font-semibold text-white mt-1"
              >
                {formatInrFull(result.monthlyEmiInr)}
                <span className="text-sm font-normal text-white/65 ml-1">/ mo</span>
              </p>
            </div>

            {/* Chart & Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="h-36 w-full min-w-[120px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={38}
                      outerRadius={56}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {chartData.map((entry, idx) => (
                        <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatInrFull(Number(value))}
                      contentStyle={{
                        backgroundColor: "#14251F",
                        borderColor: "rgba(209,177,107,0.4)",
                        color: "#fff",
                        fontSize: "12px",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5 text-xs font-ui">
                <div>
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#123C32] border border-white/30 mr-1.5" />
                  <span className="text-white/70">Principal ({result.principalPercentage}%)</span>
                  <p className="font-semibold text-white pl-4">{formatInrFull(result.loanAmountInr)}</p>
                </div>
                <div>
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#D9F36B] mr-1.5" />
                  <span className="text-white/70">Total Interest ({result.interestPercentage}%)</span>
                  <p className="font-semibold text-[#D9F36B] pl-4">{formatInrFull(result.totalInterestInr)}</p>
                </div>
                <div className="pt-2 border-t border-white/10">
                  <span className="text-white/70">Total Repayment</span>
                  <p className="font-semibold text-white">{formatInrFull(result.totalRepaymentInr)}</p>
                </div>
              </div>
            </div>
          </div>

          {onRequestLoanAssistance ? (
            <button
              type="button"
              onClick={() => onRequestLoanAssistance(summaryText)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#D9F36B] text-[#0B1512] hover:bg-[#E6FA9C] font-ui text-sm font-semibold transition-colors"
            >
              <Landmark className="w-4 h-4" />
              <span>Request Home Loan Assistance</span>
            </button>
          ) : (
            <Link
              href={`/home-loans?price=${propertyPrice}&loan=${result.loanAmountInr}#loan-enquiry`}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#D9F36B] text-[#0B1512] hover:bg-[#E6FA9C] font-ui text-sm font-semibold transition-colors"
            >
              <Landmark className="w-4 h-4" />
              <span>Request Home Loan Assistance</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
