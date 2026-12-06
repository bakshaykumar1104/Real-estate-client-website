import { describe, expect, it } from "vitest";
import { calculateHomeLoanEmi, formatInrCompact, formatInrFull } from "@/lib/finance/emi";

describe("Home Loan EMI Calculator", () => {
  it("computes reducing-balance EMI accurately for standard loan", () => {
    const res = calculateHomeLoanEmi({
      propertyPriceInr: 6_000_000,
      downPaymentInr: 1_200_000,
      annualInterestRate: 8.5,
      tenureYears: 20,
    });
    expect(res.loanAmountInr).toBe(4_800_000);
    // Standard reducing balance EMI for 48L @ 8.5% for 240 months ≈ ₹41,656
    expect(res.monthlyEmiInr).toBeGreaterThan(41_600);
    expect(res.monthlyEmiInr).toBeLessThan(41_700);
    expect(res.totalRepaymentInr).toBeGreaterThan(res.loanAmountInr);
    expect(res.principalPercentage + res.interestPercentage).toBeCloseTo(100, 1);
  });

  it("handles zero interest rate correctly without NaN or Infinity", () => {
    const res = calculateHomeLoanEmi({
      propertyPriceInr: 2_400_000,
      downPaymentInr: 0,
      annualInterestRate: 0,
      tenureYears: 10,
    });
    expect(res.loanAmountInr).toBe(2_400_000);
    expect(res.monthlyEmiInr).toBe(20_000);
    expect(res.totalInterestInr).toBe(0);
    expect(res.totalRepaymentInr).toBe(2_400_000);
  });

  it("handles 100% down payment cleanly", () => {
    const res = calculateHomeLoanEmi({
      propertyPriceInr: 5_000_000,
      downPaymentInr: 6_000_000,
      annualInterestRate: 9,
      tenureYears: 15,
    });
    expect(res.loanAmountInr).toBe(0);
    expect(res.monthlyEmiInr).toBe(0);
    expect(res.totalInterestInr).toBe(0);
  });

  it("formats INR values cleanly", () => {
    expect(formatInrCompact(5_850_000)).toBe("₹58.50 L");
    expect(formatInrCompact(18_500_000)).toBe("₹1.85 Cr");
    expect(formatInrCompact(null)).toBe("Price on Request");
    expect(formatInrFull(28_000)).toContain("28,000");
  });
});
