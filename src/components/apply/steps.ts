import {
  BUDGET_IDS,
  CREDIT_IDS,
  EMPLOYMENT_IDS,
  HOUSING_IDS,
  TENURE_IDS,
  TIMING_IDS,
  TRADE_IN_IDS,
  VEHICLE_IDS,
  formatPhone,
  type Answers,
} from "@/lib/application";
import { cad } from "@/lib/finance";
import { fmt, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";

export type Option = { id: string; label: string; detail?: string };
type Ctx = { t: Dictionary; locale: Locale; newcomer: boolean };

type Base = { id: string; ask: (a: Answers, ctx: Ctx) => string[] };
export type ChoiceStep = Base & { kind: "choice"; key: keyof Answers; options: (ctx: Ctx) => Option[]; columns?: 1 | 2 };
export type InputStep = Base & { kind: "income" | "name" | "phone" | "email" | "details" | "review" };
export type Step = ChoiceStep | InputStep;

const opts = (ids: readonly string[], labels: Record<string, string>, detail?: (id: string) => string | undefined): Option[] =>
  ids.map((id) => ({ id, label: labels[id], detail: detail?.(id) }));

const reaction = (t: Dictionary, credit?: string) => {
  switch (credit) {
    case "poor":
    case "proposal":
      return t.apply.ask.reactionLow;
    case "none":
      return t.apply.ask.reactionNone;
    case "excellent":
    case "good":
      return t.apply.ask.reactionHigh;
    default:
      return t.apply.ask.reactionDefault;
  }
};

const creditLabels = (t: Dictionary): Record<string, string> => ({
  excellent: t.credit.excellent,
  good: t.credit.good,
  fair: t.credit.fair,
  poor: t.credit.poor,
  proposal: t.credit.proposal,
  none: t.credit.none,
  unsure: t.credit.unsure,
});

export const STEPS: Step[] = [
  {
    id: "vehicle",
    kind: "choice",
    key: "vehicle",
    options: ({ t }) => opts(VEHICLE_IDS, t.apply.options.vehicle),
    ask: (_a, { t }) => t.apply.ask.vehicle,
  },
  {
    id: "budget",
    kind: "choice",
    key: "budget",
    options: ({ t }) => opts(BUDGET_IDS, t.apply.options.budget, () => t.money.perMonth),
    ask: (a, { t }) => [a.vehicle === "unsure" ? t.apply.ask.budgetUnsure : t.apply.ask.budgetChosen, t.apply.ask.budget],
  },
  {
    id: "credit",
    kind: "choice",
    key: "credit",
    options: ({ t }) => opts(CREDIT_IDS, creditLabels(t), (id) => t.credit.ranges[id as keyof typeof t.credit.ranges]),
    ask: (_a, { t, newcomer }) => [t.apply.ask.credit, ...(newcomer ? [t.apply.ask.creditNewcomer] : [])],
  },
  {
    id: "employment",
    kind: "choice",
    key: "employment",
    options: ({ t }) => opts(EMPLOYMENT_IDS, t.apply.options.employment),
    ask: (a, { t }) => [reaction(t, a.credit), t.apply.ask.employment],
  },
  {
    id: "income",
    kind: "income",
    ask: (a, { t }) => [a.employment === "benefits" || a.employment === "retired" ? t.apply.ask.incomeBenefits : t.apply.ask.income],
  },
  { id: "tenure", kind: "choice", key: "tenure", options: ({ t }) => opts(TENURE_IDS, t.apply.options.tenure), ask: (_a, { t }) => [t.apply.ask.tenure] },
  { id: "housing", kind: "choice", key: "housing", options: ({ t }) => opts(HOUSING_IDS, t.apply.options.housing), ask: (_a, { t }) => [t.apply.ask.housing] },
  {
    id: "tradeIn",
    kind: "choice",
    key: "tradeIn",
    columns: 1,
    options: ({ t }) => opts(TRADE_IN_IDS, t.apply.options.tradeIn),
    ask: (_a, { t }) => [t.apply.ask.tradeIn],
  },
  { id: "timing", kind: "choice", key: "timing", options: ({ t }) => opts(TIMING_IDS, t.apply.options.timing), ask: (_a, { t }) => [t.apply.ask.timing] },
  { id: "name", kind: "name", ask: (_a, { t }) => t.apply.ask.name },
  { id: "phone", kind: "phone", ask: (a, { t }) => t.apply.ask.phone.map((s) => fmt(s, { name: a.firstName ?? "" })) },
  { id: "email", kind: "email", ask: (_a, { t }) => [t.apply.ask.email] },
  { id: "details", kind: "details", ask: (_a, { t }) => t.apply.ask.details },
  { id: "review", kind: "review", ask: (a, { t }) => [fmt(t.apply.ask.review, { name: a.firstName ?? "" })] },
];

/** What the user's bubble says for a finished step. */
export function answerText(step: Step, a: Answers, ctx: Ctx): string {
  const { t, locale } = ctx;
  switch (step.kind) {
    case "choice":
      return step.options(ctx).find((o) => o.id === a[step.key])?.label ?? "";
    case "income":
      return fmt(t.apply.fields.incomeAnswer, { amount: cad(Number(a.income || 0), 0, locale) });
    case "name":
      return `${a.firstName} ${a.lastName}`;
    case "phone":
      return formatPhone(a.phone || "");
    case "email":
      return a.email || "";
    case "details": {
      const dob = a.dateOfBirth
        ? new Date(`${a.dateOfBirth}T00:00:00`).toLocaleDateString(locale === "fr" ? "fr-CA" : "en-CA", { year: "numeric", month: "long", day: "numeric" })
        : "";
      return `${(a.postalCode || "").toUpperCase()} · ${fmt(t.apply.fields.born, { date: dob })}`;
    }
    default:
      return "";
  }
}
