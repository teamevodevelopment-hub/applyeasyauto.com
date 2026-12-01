import { z } from "zod";
import { CREDIT_TIERS } from "./finance";

/** Answer option IDs. Visible labels live in the dictionaries (src/i18n). */
export const VEHICLE_IDS = ["car", "suv", "truck", "van", "unsure"] as const;
export const EMPLOYMENT_IDS = ["full-time", "part-time", "self-employed", "gig", "retired", "benefits", "student", "other"] as const;
export const HOUSING_IDS = ["rent", "own", "family", "other"] as const;
export const CREDIT_IDS = CREDIT_TIERS.map((t) => t.id) as unknown as readonly [string, ...string[]];
/** Ontario and Quebec first: that's where we deliver. */
export const PROVINCES = ["ON", "QC", "AB", "BC", "MB", "NB", "NL", "NS", "PE", "SK", "NT", "NU", "YT"] as const;

/** Employment types that have an employer and job title. */
export const EMPLOYED = new Set<string>(["full-time", "part-time", "self-employed", "gig"]);

export const BUDGET_MIN = 150;
export const BUDGET_MAX = 1200;
export const BUDGET_STEP = 25;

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

export const formatPostal = (s: string) => {
  const c = s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  return c.length > 3 ? `${c.slice(0, 3)} ${c.slice(3)}` : c;
};

const int = (min: number, max: number) => z.coerce.number().int().min(min).max(max);

/** Every answer field and its rule. */
const fields = {
  vehicle: z.enum(VEHICLE_IDS),
  budget: int(BUDGET_MIN, BUDGET_MAX),
  credit: z.enum(CREDIT_IDS),

  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().refine((v) => /^[2-9]\d{9}$/.test(phoneDigits(v)), "Enter a 10-digit Canadian phone number"),

  street: z.string().trim().min(3).max(120),
  unit: z.string().trim().max(20).optional(),
  city: z.string().trim().min(2).max(60),
  province: z.enum(PROVINCES),
  postalCode: z.string().trim().regex(POSTAL_CODE, "Enter a valid postal code"),
  placeId: z.string().max(300).optional(),
  housing: z.enum(HOUSING_IDS),
  housingCost: int(0, 20000),
  residenceYears: int(0, 80),
  residenceMonths: int(0, 11),
  dateOfBirth: z.string().refine((v) => {
    const a = ageOn(v);
    return a >= 18 && a <= 100;
  }, "You need to be 18 or older"),

  employment: z.enum(EMPLOYMENT_IDS),
  employer: z.string().trim().max(80).optional(),
  jobTitle: z.string().trim().max(80).optional(),
  employmentYears: int(0, 60),
  employmentMonths: int(0, 11),
  income: int(1, 100000),
};

export type FieldName = keyof typeof fields;

/** Per-field rules, shared by the browser and the server. */
export const FIELD_RULES = fields;

/** The fields asked on each step, in order. Used for validation and partial saves. */
export const STEP_FIELDS: FieldName[][] = [
  ["vehicle", "budget", "credit"],
  ["firstName", "lastName", "email", "phone"],
  ["street", "unit", "city", "province", "postalCode", "housing", "housingCost", "residenceYears", "residenceMonths", "dateOfBirth"],
  ["employment", "employer", "jobTitle", "employmentYears", "employmentMonths", "income"],
];

const meta = {
  locale: z.enum(["en", "fr"]).default("en"),
  company: z.string().max(0).optional(), // honeypot: must stay empty
  attribution: z.record(z.string(), z.string().max(300)).optional(),
  phoneToken: z.string().max(200).optional(), // proof the phone passed the text-code check
};

/** A finished application: every field valid, both consents given. */
export const leadSchema = z
  .object({
    ...fields,
    ...meta,
    consent: z.literal(true),
    marketingConsent: z.boolean().optional(),
  })
  .superRefine((v, ctx) => {
    if (EMPLOYED.has(v.employment)) {
      if (!v.employer) ctx.addIssue({ code: "custom", path: ["employer"], message: "Enter your employer" });
      if (!v.jobTitle) ctx.addIssue({ code: "custom", path: ["jobTitle"], message: "Enter your job title" });
    }
  });

/**
 * A partial application, saved as the visitor goes. Any field that's missing or
 * not valid yet is simply dropped, so a half-typed answer never blocks the save.
 */
export const draftSchema = z.object({
  ...Object.fromEntries(Object.entries(fields).map(([k, s]) => [k, (s as z.ZodType).optional().catch(undefined)])),
  ...meta,
}) as unknown as z.ZodType<
  Partial<z.infer<z.ZodObject<typeof fields>>> & { locale: "en" | "fr"; company?: string; attribution?: Record<string, string>; phoneToken?: string }
>;

export const leadRequestSchema = z.object({
  leadId: z.string().uuid(),
  stage: z.enum(["partial", "complete"]),
  step: z.number().int().min(0).max(STEP_FIELDS.length),
  /** Partial only: email the team ("Partial lead, call now"). Sent once, when the phone is entered. */
  notify: z.boolean().optional(),
  /** Partial only: the visitor left without submitting; send this partial lead to the CRM (once). */
  final: z.boolean().optional(),
  data: z.unknown(),
});

export type Lead = z.infer<typeof leadSchema>;
export type Draft = z.infer<typeof draftSchema>;
/** Form state: everything as the visitor typed it (strings), plus consents. */
export type Answers = Partial<Record<FieldName, string>> & {
  consent?: boolean;
  marketingConsent?: boolean;
  /** Signed proof from /api/verify, and the number (digits) it was issued for. */
  phoneToken?: string;
  verifiedPhone?: string;
};
