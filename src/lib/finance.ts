/**
 * Payment maths for the calculator, the hero example and the application estimate.
 *
 * The APRs below are illustrative assumptions per credit band, in line with
 * published Canadian ranges (good credit roughly 7–9%, subprime roughly 17–30%).
 * They are not offers. Replace them with your lenders' real rate sheet (CONFIRM).
 * Canada's criminal interest rate cap is 35% APR (Criminal Code s.347, since Jan 1 2025),
 * so nothing here may exceed that.
 */

export const LEGAL_MAX_APR = 35;

/** Lowest advertised rate: "as low as 5.49% APR, O.A.C." (on approved credit). */
export const RATE_FLOOR = 5.49;

export type CreditTier = {
  id: string;
  label: string;
  range?: string;
  apr: number;
};

/** Bands follow Equifax Canada's published score ranges (300–900). */
export const CREDIT_TIERS: CreditTier[] = [
  { id: "excellent", label: "Excellent", range: "760+", apr: RATE_FLOOR },
  { id: "good", label: "Good", range: "660–759", apr: 8.99 },
  { id: "fair", label: "Fair", range: "560–659", apr: 12.99 },
  { id: "poor", label: "Poor", range: "Under 560", apr: 19.99 },
  { id: "unsure", label: "Not sure", apr: 14.99 },
];

export const TERMS = [48, 60, 72, 84, 96] as const;
export const DEFAULT_TERM = 84;

export type Frequency = "monthly" | "biweekly";
const PERIODS: Record<Frequency, number> = { monthly: 12, biweekly: 26 };

export function tierById(id: string | undefined): CreditTier {
  return CREDIT_TIERS.find((t) => t.id === id) ?? CREDIT_TIERS[CREDIT_TIERS.length - 1];
}

/** Payment per period for a loan amount. */
export function payment(principal: number, apr: number, months: number, freq: Frequency = "monthly"): number {
  if (principal <= 0) return 0;
  const n = Math.round((months / 12) * PERIODS[freq]);
  const r = apr / 100 / PERIODS[freq];
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

/** Loan amount a fixed payment pays off. */
export function principalFromPayment(pmt: number, apr: number, months: number, freq: Frequency = "monthly"): number {
  const n = Math.round((months / 12) * PERIODS[freq]);
  const r = apr / 100 / PERIODS[freq];
  if (r === 0) return pmt * n;
  return (pmt * (1 - Math.pow(1 + r, -n))) / r;
}

export function loanSummary(principal: number, apr: number, months: number, freq: Frequency) {
  const n = Math.round((months / 12) * PERIODS[freq]);
  const pmt = payment(principal, apr, months, freq);
  const total = pmt * n;
  return { payment: pmt, payments: n, total, costOfBorrowing: Math.max(0, total - principal) };
}

export const cad = (v: number, digits = 0, locale: "en" | "fr" = "en") =>
  new Intl.NumberFormat(locale === "fr" ? "fr-CA" : "en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(v);

export const percent = (v: number, locale: "en" | "fr" = "en") =>
  new Intl.NumberFormat(locale === "fr" ? "fr-CA" : "en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);

export const roundTo = (v: number, step: number) => Math.round(v / step) * step;

/** The representative example shown wherever a payment is advertised. */
export const REPRESENTATIVE = (() => {
  const principal = 20000;
  const apr = 9.99;
  const months = 84;
  const s = loanSummary(principal, apr, months, "biweekly");
  return { principal, apr, months, ...s };
})();

/** Same loan as the representative example, at any APR (e.g. the 5.49% floor). */
export const exampleAt = (apr: number) => {
  const { principal, months } = REPRESENTATIVE;
  return { principal, apr, months, ...loanSummary(principal, apr, months, "biweekly") };
};

type Example = ReturnType<typeof exampleAt>;

/** Values for the representative-example sentence, formatted for a language. */
export const representativeVars = (locale: "en" | "fr" = "en", ex: Example = REPRESENTATIVE) => ({
  principal: cad(ex.principal, 0, locale),
  apr: percent(ex.apr, locale),
  months: ex.months,
  payment: cad(ex.payment, 2, locale),
  payments: ex.payments,
  cost: cad(ex.costOfBorrowing, 2, locale),
  total: cad(ex.total, 2, locale),
});

/** Monthly budget bands used by the application. */
export const BUDGETS = [
  { id: "under-300", label: "Under $300", low: 200, high: 300 },
  { id: "300-400", label: "$300 to $400", low: 300, high: 400 },
  { id: "400-500", label: "$400 to $500", low: 400, high: 500 },
  { id: "500-600", label: "$500 to $600", low: 500, high: 600 },
  { id: "over-600", label: "Over $600", low: 600, high: 750 },
] as const;

export function budgetForMonthly(amount: number) {
  return BUDGETS.find((b) => amount < b.high) ?? BUDGETS[BUDGETS.length - 1];
}

/** Estimated loan range for a monthly budget band and credit tier, over the default term. */
export function estimateRange(budgetId: string, tierId: string) {
  const band = BUDGETS.find((b) => b.id === budgetId) ?? BUDGETS[1];
  const tier = tierById(tierId);
  const low = roundTo(principalFromPayment(band.low, tier.apr, DEFAULT_TERM), 500);
  const high = roundTo(principalFromPayment(band.high, tier.apr, DEFAULT_TERM), 500);
  return { low, high, apr: tier.apr, months: DEFAULT_TERM, tier, band };
}

/** Estimated loan range for an exact monthly budget (±10%) and credit tier, over the default term. */
export function estimateForMonthly(monthly: number, tierId: string) {
  const tier = tierById(tierId);
  const low = roundTo(principalFromPayment(monthly * 0.9, tier.apr, DEFAULT_TERM), 500);
  const high = roundTo(principalFromPayment(monthly * 1.1, tier.apr, DEFAULT_TERM), 500);
  return { low, high, apr: tier.apr, months: DEFAULT_TERM };
}
