export interface EmiCalculationInput {
  propertyPriceInr: number;
  downPaymentInr: number;
  annualInterestRate: number;
  tenureYears: number;
}

export interface EmiCalculationResult {
  loanAmountInr: number;
  monthlyEmiInr: number;
  totalInterestInr: number;
  totalRepaymentInr: number;
  principalPercentage: number;
  interestPercentage: number;
  tenureMonths: number;
}

/**
 * Computes monthly reducing-balance EMI accurately in INR.
 * Explicitly handles zero-interest loans, down payment >= property price, and invalid inputs.
 */
export function calculateHomeLoanEmi(input: EmiCalculationInput): EmiCalculationResult {
  const price = Math.max(0, Number.isFinite(input.propertyPriceInr) ? input.propertyPriceInr : 0);
  const downPayment = Math.min(
    price,
    Math.max(0, Number.isFinite(input.downPaymentInr) ? input.downPaymentInr : 0)
  );
  const loanAmount = Math.max(0, price - downPayment);
  const tenureYears = Math.max(1, Math.min(35, Number.isFinite(input.tenureYears) ? input.tenureYears : 20));
  const tenureMonths = Math.round(tenureYears * 12);
  const annualRate = Math.max(0, Math.min(25, Number.isFinite(input.annualInterestRate) ? input.annualInterestRate : 0));

  if (loanAmount === 0 || tenureMonths === 0) {
    return {
      loanAmountInr: 0,
      monthlyEmiInr: 0,
      totalInterestInr: 0,
      totalRepaymentInr: 0,
      principalPercentage: 100,
      interestPercentage: 0,
      tenureMonths,
    };
  }

  let monthlyEmi = 0;
  let totalRepayment = 0;

  if (annualRate === 0) {
    monthlyEmi = loanAmount / tenureMonths;
    totalRepayment = loanAmount;
  } else {
    const r = annualRate / 12 / 100;
    const factor = Math.pow(1 + r, tenureMonths);
    monthlyEmi = (loanAmount * r * factor) / (factor - 1);
    totalRepayment = monthlyEmi * tenureMonths;
  }

  const totalInterest = Math.max(0, totalRepayment - loanAmount);
  const principalPct = totalRepayment > 0 ? Math.round((loanAmount / totalRepayment) * 1000) / 10 : 100;
  const interestPct = Math.round((100 - principalPct) * 10) / 10;

  return {
    loanAmountInr: Math.round(loanAmount),
    monthlyEmiInr: Math.round(monthlyEmi),
    totalInterestInr: Math.round(totalInterest),
    totalRepaymentInr: Math.round(totalRepayment),
    principalPercentage: principalPct,
    interestPercentage: interestPct,
    tenureMonths,
  };
}

export function formatInrCompact(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "Price on Request";
  }
  if (amount >= 10_000_000) {
    const cr = amount / 10_000_000;
    return `₹${cr.toFixed(cr % 1 === 0 ? 0 : 2)} Cr`;
  }
  if (amount >= 100_000) {
    const lakh = amount / 100_000;
    return `₹${lakh.toFixed(lakh % 1 === 0 ? 0 : 2)} L`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatInrFull(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "Price on Request";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
