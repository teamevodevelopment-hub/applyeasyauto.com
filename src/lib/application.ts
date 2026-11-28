import { z } from "zod";
import { BUDGETS, CREDIT_TIERS } from "./finance";

/** Answer option IDs. Visible labels live in the dictionaries (src/i18n). */
export const VEHICLE_IDS = ["car", "suv", "truck", "van", "unsure"] as const;
export const EMPLOYMENT_IDS = ["full-time", "part-time", "self-employed", "gig", "retired", "benefits", "student", "other"] as const;
export const TENURE_IDS = ["under-6m", "6-12m", "1-2y", "2y-plus"] as const;
export const HOUSING_IDS = ["rent", "own", "family", "other"] as const;
export const TRADE_IN_IDS = ["yes", "owing", "no"] as const;
export const TIMING_IDS = ["asap", "two-weeks", "month", "exploring"] as const;
export const BUDGET_IDS = BUDGETS.map((b) => b.id) as unknown as readonly [string, ...string[]];
export const CREDIT_IDS = CREDIT_TIERS.map((t) => t.id) as unknown as readonly [string, ...string[]];

export const POSTAL_CODE = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d$/i;

export function ageOn(dob: string, now = new Date()) {
  const d = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(d.getTime())) return -1;
  let age = now.getFullYear() - d.getFullYear();
  const md = now.getMonth() - d.getMonth();
  if (md < 0 || (md === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

export const phoneDigits = (s: string) => {
  const d = s.replace(/\D/g, "");
  return d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
};

export const formatPhone = (s: string) => {
  const d = phoneDigits(s).slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

export const leadSchema = z.object({
  locale: z.enum(["en", "fr"]).default("en"),
  vehicle: z.enum(VEHICLE_IDS),
  budget: z.enum(BUDGET_IDS),
  credit: z.enum(CREDIT_IDS),
  employment: z.enum(EMPLOYMENT_IDS),
  income: z.coerce.number().int().min(1).max(100000),
  tenure: z.enum(TENURE_IDS),
  housing: z.enum(HOUSING_IDS),
  tradeIn: z.enum(TRADE_IN_IDS),
  timing: z.enum(TIMING_IDS),
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  phone: z.string().refine((v) => /^[2-9]\d{9}$/.test(phoneDigits(v)), "Enter a 10-digit Canadian phone number"),
  email: z.string().trim().toLowerCase().email().max(120),
  postalCode: z.string().trim().regex(POSTAL_CODE, "Enter a valid postal code"),
  dateOfBirth: z.string().refine((v) => {
    const a = ageOn(v);
    return a >= 18 && a <= 100;
  }, "You need to be 18 or older"),
  consent: z.literal(true),
  marketingConsent: z.boolean().optional(),
  newcomer: z.boolean().optional(),
  company: z.string().max(0).optional(), // honeypot: must stay empty
  attribution: z.record(z.string(), z.string().max(300)).optional(),
});

export type Lead = z.infer<typeof leadSchema>;
export type Answers = Partial<Omit<Lead, "income" | "locale">> & { income?: string };
