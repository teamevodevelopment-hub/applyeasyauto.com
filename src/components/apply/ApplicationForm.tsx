"use client";

import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Car,
  CarFront,
  Check,
  CheckCircle2,
  CloudCheck,
  HelpCircle,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { THANK_YOU_VIDEO } from "@/config/video";
import { ROUTES, fmt } from "@/i18n/config";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import {
  BUDGET_MAX,
  BUDGET_MIN,
  BUDGET_STEP,
  EMPLOYED,
  EMPLOYMENT_IDS,
  FIELD_RULES,
  HOUSING_IDS,
  STEP_FIELDS,
  VEHICLE_IDS,
  ageOn,
  formatPhone,
  type Answers,
  type FieldName,
} from "@/lib/application";
import { CREDIT_TIERS, cad, percent } from "@/lib/finance";
import { readAttribution, track } from "@/lib/tracking";
import { LanguageSwitch } from "../layout/LanguageSwitch";
import { buttonClass } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { AddressField, type Address } from "./AddressField";
import { ThankYouVideo } from "./ThankYouVideo";
import {
  MoneyInput,
  RadioCards,
  SelectGroup,
  SelectInput,
  TextInput,
} from "./Fields";

const STORE_KEY = "ea-application-v2";
const STEP_NAMES = ["vehicle", "contact", "home", "income"];
const AUTOSAVE_MS = 2500;

type ErrorKey =
  FieldName | "address" | "residence" | "employmentTime" | "consent";
type Errors = Partial<Record<ErrorKey, string>>;
type Dob = { y: string; m: string; d: string };
type Result = {
  reference: string;
  estimate: { low: number; high: number; apr: number; months: number } | null;
};
type Saved = {
  leadId: string;
  step: number;
  answers: Answers;
  dob: Dob;
  manual: boolean;
};

const VEHICLE_ICONS = {
  car: Car,
  suv: CarFront,
  truck: Truck,
  van: Bus,
  unsure: HelpCircle,
};
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

function newLeadId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
        (+c ^ ((Math.random() * 16) >> (+c / 4))).toString(16),
      );
}

function initialState(params: URLSearchParams): Saved {
  let saved: Saved | null = null;
  try {
    saved = JSON.parse(window.sessionStorage.getItem(STORE_KEY) || "null");
  } catch {}
  const base: Saved = saved ?? {
    leadId: newLeadId(),
    step: 0,
    answers: { budget: "400" },
    dob: { y: "", m: "", d: "" },
    manual: false,
  };
  // Pre-fills from the homepage (?vehicle=, ?credit=, ?budget=, ?employment=).
  const a = { ...base.answers };
  const vehicle = params.get("vehicle");
  if (vehicle && (VEHICLE_IDS as readonly string[]).includes(vehicle))
    a.vehicle = vehicle;
  const credit = params.get("credit");
  if (credit && CREDIT_TIERS.some((t) => t.id === credit)) a.credit = credit;
  const budget =
    Math.round(Number(params.get("budget")) / BUDGET_STEP) * BUDGET_STEP;
  if (budget)
    a.budget = String(Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, budget)));
  const employment = params.get("employment");
  if (employment && (EMPLOYMENT_IDS as readonly string[]).includes(employment))
    a.employment = employment;
  return { ...base, answers: a };
}

const dobString = (d: Dob) =>
  d.y && d.m && d.d
    ? `${d.y}-${d.m.padStart(2, "0")}-${d.d.padStart(2, "0")}`
    : "";

export function ApplicationForm() {
  const locale = useLocale();
  const dict = useDict();
  const t = dict.apply;
  const f = t.fields;
  const params = useSearchParams();

  const [init] = useState(() => initialState(params));
  const [leadId] = useState(init.leadId);
  const [step, setStep] = useState(init.step);
  const [answers, setAnswers] = useState<Answers>(init.answers);
  const [dob, setDob] = useState<Dob>(init.dob);
  const [manual, setManual] = useState(init.manual);
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [saved, setSaved] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);
  const lastSent = useRef("");

  const set = (patch: Partial<Answers>) => {
    setAnswers((a) => ({ ...a, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      for (const k of Object.keys(patch)) delete next[k as ErrorKey];
      return next;
    });
  };

  // Remember progress for this tab (survives a reload).
  useEffect(() => {
    if (result) return;
    try {
      window.sessionStorage.setItem(
        STORE_KEY,
        JSON.stringify({ leadId, step, answers, dob, manual } satisfies Saved),
      );
    } catch {}
  }, [leadId, step, answers, dob, manual, result]);

  useEffect(() => {
    track("apply_start", { locale });
  }, [locale]);

  // ---------- Partial saves: record the application even if it's abandoned ----------
  const full = useCallback(
    (): Answers => ({ ...answers, dateOfBirth: dobString(dob) || undefined }),
    [answers, dob],
  );
  const hasContact = Boolean(
    answers.firstName?.trim() ||
    answers.lastName?.trim() ||
    answers.email?.trim() ||
    answers.phone?.trim(),
  );

  const send = useCallback(
    (stepsDone: number, beacon = false) => {
      if (!hasContact || result) return;
      const body = JSON.stringify({
        leadId,
        stage: "partial",
        step: stepsDone,
        data: {
          ...full(),
          locale,
          company: honeypot,
          attribution: readAttribution(),
        },
      });
      if (body === lastSent.current) return;
      lastSent.current = body;
      if (beacon && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(
          "/api/leads",
          new Blob([body], { type: "application/json" }),
        );
        return;
      }
      fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      })
        .then((r) => r.ok && setSaved(true))
        .catch(() => (lastSent.current = ""));
    },
    [hasContact, result, leadId, full, locale, honeypot],
  );

  // Save a moment after they stop typing…
  useEffect(() => {
    if (!hasContact || result) return;
    const timer = setTimeout(() => send(step), AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [answers, dob, step, hasContact, result, send]);

  // …and immediately if they close or leave the tab.
  useEffect(() => {
    const flush = () =>
      document.visibilityState === "hidden" && send(step, true);
    const leave = () => send(step, true);
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      window.removeEventListener("pagehide", leave);
    };
  }, [send, step]);

  // ---------- Validation ----------
  function validate(s: number): Errors {
    const a = full();
    const e: Errors = {};
    const bad = (k: FieldName) => !FIELD_RULES[k].safeParse(a[k] ?? "").success;
    for (const k of STEP_FIELDS[s]) {
      if (
        k === "unit" ||
        k === "employer" ||
        k === "jobTitle" ||
        k === "residenceMonths" ||
        k === "employmentMonths"
      )
        continue;
      if (k === "residenceYears") {
        if (bad("residenceYears") || bad("residenceMonths"))
          e.residence = t.errors.residence;
        continue;
      }
      if (k === "employmentYears") {
        if (bad("employmentYears") || bad("employmentMonths"))
          e.employmentTime = t.errors.residence;
        continue;
      }
      if (k === "dateOfBirth") {
        const v = dobString(dob);
        if (!v) e.dateOfBirth = t.errors.dateOfBirth;
        else if (ageOn(v) < 18) e.dateOfBirth = t.errors.underage;
        continue;
      }
      if (bad(k)) e[k] = (t.errors as Record<string, string>)[k];
    }
    if (
      s === 2 &&
      Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) &&
      !manual &&
      (e.street || e.city || e.province || e.postalCode)
    ) {
      e.address = t.errors.address;
      for (const k of ["street", "city", "province", "postalCode"] as const)
        delete e[k];
    }
    if (s === 3) {
      if (a.employment && EMPLOYED.has(a.employment)) {
        if (!a.employer?.trim()) e.employer = t.errors.employer;
        if (!a.jobTitle?.trim()) e.jobTitle = t.errors.jobTitle;
      }
      if (!a.consent) e.consent = t.errors.consent;
    }
    return e;
  }

  const focusFirstError = () =>
    requestAnimationFrame(() => {
      const el = cardRef.current?.querySelector<HTMLElement>(
        '[aria-invalid="true"], fieldset[aria-describedby*="err"] input',
      );
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
    });

  const goTo = (s: number) => {
    setStep(s);
    setErrors({});
    setSummary("");
    requestAnimationFrame(() =>
      cardRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }),
    );
  };

  const next = () => {
    const e = validate(step);
    if (Object.keys(e).length) {
      setErrors(e);
      setSummary(t.errors.summary);
      focusFirstError();
      return;
    }
    track("apply_step", { step: STEP_NAMES[step], index: step + 1, locale });
    if (step === 1) track("lead_contact_captured", { locale });
    send(step + 1);
    goTo(step + 1);
  };

  const submit = async () => {
    const e = validate(3);
    if (Object.keys(e).length) {
      setErrors(e);
      setSummary(t.errors.summary);
      focusFirstError();
      return;
    }
    setSubmitting(true);
    setSummary("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId,
          stage: "complete",
          step: 4,
          data: {
            ...full(),
            locale,
            company: honeypot,
            attribution: readAttribution(),
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 422 && json.fields) {
        // Send them back to the first step with a problem.
        const keys = Object.keys(json.fields) as FieldName[];
        const target = STEP_FIELDS.findIndex((fs) =>
          fs.some((k) => keys.includes(k)),
        );
        if (target >= 0 && target !== step) setStep(target);
        setErrors(
          Object.fromEntries(
            keys.map((k) => [
              k,
              (t.errors as Record<string, string>)[k] ?? json.fields[k],
            ]),
          ),
        );
        setSummary(t.errors.summary);
        focusFirstError();
        return;
      }
      if (!res.ok) throw new Error();
      lastSent.current = "done";
      setResult({ reference: json.reference, estimate: json.estimate ?? null });
      try {
        window.sessionStorage.removeItem(STORE_KEY);
      } catch {}
      track("lead_submitted", {
        vehicle: answers.vehicle,
        credit: answers.credit,
        budget: Number(answers.budget),
        employment: answers.employment,
        locale,
      });
      requestAnimationFrame(() =>
        window.scrollTo({ top: 0, behavior: "smooth" }),
      );
    } catch {
      setSummary(t.errors.network);
    } finally {
      setSubmitting(false);
    }
  };

  const address: Address = {
    street: answers.street ?? "",
    unit: answers.unit ?? "",
    city: answers.city ?? "",
    province: answers.province ?? "",
    postalCode: answers.postalCode ?? "",
    placeId: answers.placeId ?? "",
  };
  const years = range(0, 40).map((n) => ({
    value: String(n),
    label: `${n} ${n === 1 ? (locale === "fr" ? "an" : "year") : locale === "fr" ? "ans" : "years"}`,
  }));
  const months = range(0, 11).map((n) => ({
    value: String(n),
    label: `${n} ${locale === "fr" ? "mois" : n === 1 ? "month" : "months"}`,
  }));
  const thisYear = new Date().getFullYear();
  const monthNames = range(1, 12).map((m) => ({
    value: String(m),
    label: new Intl.DateTimeFormat(locale === "fr" ? "fr-CA" : "en-CA", {
      month: "long",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2000, m - 1, 1))),
  }));
  const setDobPart = (part: keyof Dob) => (v: string) => {
    setDob((d) => ({ ...d, [part]: v }));
    setErrors((e) => ({ ...e, dateOfBirth: undefined }));
  };
  const dobDay = {
    label: locale === "fr" ? "Jour" : "Day",
    name: "dobDay",
    autoComplete: "bday-day",
    value: dob.d,
    onChange: setDobPart("d"),
    options: range(1, 31).map((n) => ({ value: String(n), label: String(n) })),
  };
  const dobMonth = {
    label: locale === "fr" ? "Mois" : "Month",
    name: "dobMonth",
    autoComplete: "bday-month",
    value: dob.m,
    onChange: setDobPart("m"),
    options: monthNames,
  };
  const dobYear = {
    label: locale === "fr" ? "Année" : "Year",
    name: "dobYear",
    autoComplete: "bday-year",
    value: dob.y,
    onChange: setDobPart("y"),
    options: range(thisYear - 100, thisYear - 18)
      .reverse()
      .map((n) => ({ value: String(n), label: String(n) })),
  };
  const budget = Number(answers.budget ?? 400);
  const fill = ((budget - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100;

  return (
    <div className="min-h-dvh bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo
            className="h-7 w-auto"
            href={ROUTES[locale].home}
            label={dict.common.home}
            priority
          />
          <div className="flex items-center gap-1 sm:gap-3">
            <span className="hidden items-center gap-1.5 text-[14px] font-semibold text-success-700 sm:inline-flex">
              <Lock className="size-4" aria-hidden /> {t.secure}
            </span>
            <LanguageSwitch />
            <Link
              href={ROUTES[locale].home}
              className="rounded-lg px-2.5 py-2 text-[14px] font-semibold text-body hover:bg-surface hover:text-ink"
            >
              {t.exit}
            </Link>
          </div>
        </div>
      </header>

      <div className="border-b border-success-600/15 bg-success-50">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success-600 text-white">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          <p className="text-[14.5px] leading-snug text-success-700 sm:text-[15px]">
            <strong className="font-bold">{t.soft.banner}</strong>{" "}
            <span className="hidden sm:inline">{t.soft.bannerSub}</span>
          </p>
        </div>
      </div>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <div
          ref={cardRef}
          className="scroll-mt-4 rounded-2xl bg-white shadow-[0_1px_3px_rgb(11_27_51/0.06)] ring-1 ring-line"
        >
          {result ? (
            <Done result={result} answers={answers} />
          ) : (
            <>
              {/* Progress */}
              <div className="border-b border-line px-5 py-4 sm:px-8">
                <div className="flex items-center justify-between text-[13px] font-semibold">
                  <span className="text-body">
                    {fmt(t.progress, { n: step + 1, total: 4 })}
                  </span>
                  {saved && (
                    <span
                      className="inline-flex items-center gap-1.5 text-success-700"
                      role="status"
                    >
                      <CloudCheck className="size-4" aria-hidden /> {t.saved}
                    </span>
                  )}
                </div>
                <ol
                  className="mt-3 grid grid-cols-4 gap-2"
                  aria-label={fmt(t.progress, { n: step + 1, total: 4 })}
                >
                  {t.steps.map((name, i) => (
                    <li
                      key={name}
                      aria-current={i === step ? "step" : undefined}
                    >
                      <span
                        className={`block h-1.5 rounded-full ${i < step ? "bg-brand-600" : i === step ? "bg-brand-500" : "bg-line"}`}
                      />
                      <span
                        className={`mt-1.5 hidden items-center gap-1 text-[13px] font-semibold sm:flex ${i <= step ? "text-ink" : "text-muted"}`}
                      >
                        {i < step && (
                          <Check
                            className="size-3.5 text-brand-600"
                            strokeWidth={3}
                            aria-hidden
                          />
                        )}
                        {name}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (step < 3) next();
                  else submit();
                }}
                className="px-5 py-6 sm:px-8 sm:py-8"
              >
                <div
                  key={step}
                  className="animate-[fade-up_0.35s_ease-out_both]"
                >
                  <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-success-50 px-3 py-1 text-[13px] font-semibold text-success-700 ring-1 ring-success-600/20">
                    <ShieldCheck className="size-3.5" aria-hidden />{" "}
                    {t.soft.pill}
                  </p>
                  <h1 className="text-[1.6rem] leading-tight font-bold sm:text-3xl">
                    {t.titles[step]}
                  </h1>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-body">
                    {t.intros[step]}
                  </p>

                  {summary && (
                    <p
                      role="alert"
                      className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[15px] font-medium text-red-700"
                    >
                      {summary}
                    </p>
                  )}

                  <div className="mt-7 space-y-7">
                    {step === 0 && (
                      <>
                        <RadioCards
                          legend={f.vehicle}
                          name="vehicle"
                          value={answers.vehicle ?? ""}
                          onChange={(v) => set({ vehicle: v })}
                          error={errors.vehicle}
                          options={VEHICLE_IDS.map((v) => ({
                            value: v,
                            label: t.options.vehicle[v],
                            icon: VEHICLE_ICONS[v],
                          }))}
                        />
                        <div>
                          <div className="flex items-baseline justify-between gap-4">
                            <label
                              htmlFor="budget"
                              className="text-[15px] font-semibold text-ink"
                            >
                              {f.budget}
                            </label>
                            <span className="font-display text-xl font-bold whitespace-nowrap text-ink tabular-nums">
                              {fmt(f.budgetValue, {
                                amount: cad(budget, 0, locale),
                              })}
                            </span>
                          </div>
                          <input
                            id="budget"
                            type="range"
                            className="range mt-3"
                            min={BUDGET_MIN}
                            max={BUDGET_MAX}
                            step={BUDGET_STEP}
                            value={budget}
                            onChange={(e) => set({ budget: e.target.value })}
                            aria-valuetext={fmt(f.budgetValue, {
                              amount: cad(budget, 0, locale),
                            })}
                            style={{ ["--fill" as string]: `${fill}%` }}
                          />
                          <div className="mt-1 flex justify-between text-[13px] text-muted">
                            <span>{cad(BUDGET_MIN, 0, locale)}</span>
                            <span>{cad(BUDGET_MAX, 0, locale)}+</span>
                          </div>
                        </div>
                        <RadioCards
                          legend={f.credit}
                          help={f.creditHelp}
                          name="credit"
                          columns="grid-cols-1 sm:grid-cols-2"
                          value={answers.credit ?? ""}
                          onChange={(v) => set({ credit: v })}
                          error={errors.credit}
                          options={CREDIT_TIERS.map((c) => ({
                            value: c.id,
                            label: dict.credit[
                              c.id as keyof typeof dict.credit
                            ] as string,
                            sub: (dict.credit.ranges as Record<string, string>)[
                              c.id
                            ],
                          }))}
                        />
                      </>
                    )}

                    {step === 1 && (
                      <>
                        <div className="grid gap-5 sm:grid-cols-2">
                          <TextInput
                            label={f.firstName}
                            name="firstName"
                            autoComplete="given-name"
                            value={answers.firstName ?? ""}
                            onChange={(v) => set({ firstName: v })}
                            error={errors.firstName}
                          />
                          <TextInput
                            label={f.lastName}
                            name="lastName"
                            autoComplete="family-name"
                            value={answers.lastName ?? ""}
                            onChange={(v) => set({ lastName: v })}
                            error={errors.lastName}
                          />
                        </div>
                        <TextInput
                          label={f.email}
                          name="email"
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          value={answers.email ?? ""}
                          onChange={(v) => set({ email: v })}
                          error={errors.email}
                        />
                        <TextInput
                          label={f.phone}
                          help={f.phoneHelp}
                          name="phone"
                          type="tel"
                          autoComplete="tel-national"
                          inputMode="tel"
                          placeholder="(416) 555-0123"
                          value={answers.phone ?? ""}
                          onChange={(v) => set({ phone: formatPhone(v) })}
                          error={errors.phone}
                        />
                        <p className="flex gap-2.5 rounded-lg bg-surface px-4 py-3 text-[14px] leading-relaxed text-body ring-1 ring-line">
                          <ShieldCheck
                            className="mt-0.5 size-4 shrink-0 text-brand-600"
                            aria-hidden
                          />{" "}
                          {t.saveNote}
                        </p>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <AddressField
                          locale={locale}
                          t={t}
                          value={address}
                          onChange={(patch) => set(patch)}
                          manual={manual}
                          setManual={setManual}
                          errors={{
                            address: errors.address,
                            street: errors.street,
                            city: errors.city,
                            province: errors.province,
                            postalCode: errors.postalCode,
                          }}
                        />
                        <RadioCards
                          legend={f.housing}
                          name="housing"
                          columns="grid-cols-2 sm:grid-cols-4"
                          value={answers.housing ?? ""}
                          onChange={(v) => set({ housing: v })}
                          error={errors.housing}
                          options={HOUSING_IDS.map((h) => ({
                            value: h,
                            label: t.options.housing[h],
                          }))}
                        />
                        <div className="grid gap-5 sm:grid-cols-2">
                          <MoneyInput
                            label={f.housingCost}
                            help={f.housingCostHelp}
                            name="housingCost"
                            value={answers.housingCost ?? ""}
                            onChange={(v) => set({ housingCost: v })}
                            error={errors.housingCost}
                          />
                          <SelectGroup
                            legend={f.timeAtAddress}
                            error={errors.residence}
                            parts={[
                              {
                                label: f.years,
                                name: "residenceYears",
                                value: answers.residenceYears ?? "",
                                onChange: (v) => (
                                  set({ residenceYears: v }),
                                  setErrors((e) => ({
                                    ...e,
                                    residence: undefined,
                                  }))
                                ),
                                options: years,
                              },
                              {
                                label: f.months,
                                name: "residenceMonths",
                                value: answers.residenceMonths ?? "",
                                onChange: (v) => (
                                  set({ residenceMonths: v }),
                                  setErrors((e) => ({
                                    ...e,
                                    residence: undefined,
                                  }))
                                ),
                                options: months,
                              },
                            ]}
                          />
                        </div>
                        <SelectGroup
                          legend={f.dateOfBirth}
                          error={errors.dateOfBirth}
                          parts={
                            locale === "fr"
                              ? [dobDay, dobMonth, dobYear]
                              : [dobMonth, dobDay, dobYear]
                          }
                        />
                      </>
                    )}

                    {step === 3 && (
                      <>
                        <SelectInput
                          label={f.employment}
                          name="employment"
                          placeholder={f.choose}
                          value={answers.employment ?? ""}
                          onChange={(v) => set({ employment: v })}
                          error={errors.employment}
                          options={EMPLOYMENT_IDS.map((e) => ({
                            value: e,
                            label: t.options.employment[e],
                          }))}
                        />
                        {answers.employment &&
                          EMPLOYED.has(answers.employment) && (
                            <div className="grid gap-5 sm:grid-cols-2">
                              <TextInput
                                label={
                                  answers.employment === "self-employed"
                                    ? f.business
                                    : f.employer
                                }
                                name="employer"
                                autoComplete="organization"
                                value={answers.employer ?? ""}
                                onChange={(v) => set({ employer: v })}
                                error={errors.employer}
                              />
                              <TextInput
                                label={f.jobTitle}
                                name="jobTitle"
                                autoComplete="organization-title"
                                value={answers.jobTitle ?? ""}
                                onChange={(v) => set({ jobTitle: v })}
                                error={errors.jobTitle}
                              />
                            </div>
                          )}
                        <div className="grid gap-5 sm:grid-cols-2">
                          <SelectGroup
                            legend={f.timeWithIncome}
                            error={errors.employmentTime}
                            parts={[
                              {
                                label: f.years,
                                name: "employmentYears",
                                value: answers.employmentYears ?? "",
                                onChange: (v) => (
                                  set({ employmentYears: v }),
                                  setErrors((e) => ({
                                    ...e,
                                    employmentTime: undefined,
                                  }))
                                ),
                                options: years,
                              },
                              {
                                label: f.months,
                                name: "employmentMonths",
                                value: answers.employmentMonths ?? "",
                                onChange: (v) => (
                                  set({ employmentMonths: v }),
                                  setErrors((e) => ({
                                    ...e,
                                    employmentTime: undefined,
                                  }))
                                ),
                                options: months,
                              },
                            ]}
                          />
                          <MoneyInput
                            label={f.income}
                            help={f.incomeHelp}
                            name="income"
                            value={answers.income ?? ""}
                            onChange={(v) => set({ income: v })}
                            error={errors.income}
                          />
                        </div>

                        <div className="space-y-4 rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5">
                          <label className="flex cursor-pointer gap-3">
                            <input
                              type="checkbox"
                              checked={Boolean(answers.consent)}
                              onChange={(e) => (
                                setAnswers((a) => ({
                                  ...a,
                                  consent: e.target.checked,
                                })),
                                setErrors((er) => ({
                                  ...er,
                                  consent: undefined,
                                }))
                              )}
                              aria-invalid={
                                Boolean(errors.consent) || undefined
                              }
                              className="mt-0.5 size-5 shrink-0 accent-brand-600"
                            />
                            <span className="text-[14px] leading-relaxed text-body">
                              {fmt(t.consent, {
                                company: site.legalName,
                                email: site.privacyEmail,
                              })}{" "}
                              <Link
                                href={ROUTES[locale].privacy}
                                target="_blank"
                                className="font-semibold text-brand-700 underline underline-offset-2"
                              >
                                {t.privacyLink}
                              </Link>
                            </span>
                          </label>
                          {errors.consent && (
                            <p className="pl-8 text-[14px] font-medium text-red-600">
                              {errors.consent}
                            </p>
                          )}
                          <label className="flex cursor-pointer gap-3">
                            <input
                              type="checkbox"
                              checked={Boolean(answers.marketingConsent)}
                              onChange={(e) =>
                                setAnswers((a) => ({
                                  ...a,
                                  marketingConsent: e.target.checked,
                                }))
                              }
                              className="mt-0.5 size-5 shrink-0 accent-brand-600"
                            />
                            <span className="text-[14px] leading-relaxed text-body">
                              {t.marketing}{" "}
                              <span className="text-muted">({t.optional})</span>
                            </span>
                          </label>
                        </div>
                        {/* Honeypot: hidden from people, bots fill it in */}
                        <input
                          type="text"
                          name="company"
                          tabIndex={-1}
                          autoComplete="off"
                          value={honeypot}
                          onChange={(e) => setHoneypot(e.target.value)}
                          className="hidden"
                          aria-hidden
                        />
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-9 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => goTo(step - 1)}
                      className={buttonClass("ghost", "lg", "text-body")}
                    >
                      <ArrowLeft className="size-4" aria-hidden /> {t.back}
                    </button>
                  ) : (
                    <span className="hidden sm:block" />
                  )}
                  <div className="flex flex-col items-stretch gap-2 sm:items-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className={buttonClass(
                        "primary",
                        "lg",
                        "w-full sm:w-auto sm:min-w-52",
                      )}
                    >
                      {step < 3
                        ? t.continue
                        : submitting
                          ? t.submitting
                          : t.submit}
                      {!submitting && (
                        <ArrowRight className="size-4" aria-hidden />
                      )}
                    </button>
                    <p className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-success-700 sm:justify-end">
                      <ShieldCheck className="size-3.5" aria-hidden />{" "}
                      {t.soft.submitNote}
                    </p>
                  </div>
                </div>
              </form>
            </>
          )}
        </div>

        <Trust />
      </main>
    </div>
  );
}

function Trust() {
  const a = useDict().apply;
  const t = a.trust;
  return (
    <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
      <div className="rounded-2xl bg-success-50 p-5 ring-1 ring-success-600/20 sm:p-6">
        <span className="grid size-11 place-items-center rounded-full bg-success-600 text-white">
          <ShieldCheck className="size-6" aria-hidden />
        </span>
        <h2 className="mt-3 text-lg font-bold text-success-700">
          {a.soft.title}
        </h2>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink">
          {a.soft.body}
        </p>
      </div>
      <div className="rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
        <h2 className="text-[17px] font-bold">{t.title}</h2>
        <ul className="mt-4 space-y-3">
          {t.items.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-[15px] text-ink"
            >
              <CheckCircle2
                className="mt-0.5 size-5 shrink-0 text-success-600"
                aria-hidden
              />{" "}
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-5 flex gap-2.5 border-t border-line pt-4 text-[13.5px] leading-relaxed text-body">
          <Lock className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />{" "}
          {t.secure}
        </p>
      </div>
      <p className="flex items-center justify-center gap-2 text-[14px] text-body">
        <Mail className="size-4 text-muted" aria-hidden />
        <a href={`mailto:${site.email}`} className="hover:text-ink">
          {fmt(t.help, { email: site.email })}
        </a>
      </p>
    </aside>
  );
}

function Done({ result, answers }: { result: Result; answers: Answers }) {
  const locale = useLocale();
  const dict = useDict();
  const r = dict.apply.result;
  const est = result.estimate;
  const video = THANK_YOU_VIDEO[locale];
  return (
    <div className="px-5 py-8 sm:px-10 sm:py-12">
      <span className="grid size-14 place-items-center rounded-full bg-success-50 text-success-600">
        <Check className="size-7" strokeWidth={3} aria-hidden />
      </span>
      <p className="mt-5 text-[14px] font-bold tracking-[0.06em] text-success-700 uppercase">
        {r.received}
      </p>
      <h1 className="mt-1 text-[1.75rem] leading-tight font-bold sm:text-4xl">
        {fmt(r.done, { name: answers.firstName ?? "" })}
      </h1>
      <p className="mt-2 text-[15px] text-body">
        {r.reference} <strong className="text-ink">{result.reference}</strong>
      </p>

      <div
        className={
          video
            ? "mt-7 grid gap-8 md:grid-cols-[17rem_minmax(0,1fr)] md:items-start"
            : ""
        }
      >
        {video && <ThankYouVideo files={video} />}
        <div>
          {est && (
            <div
              className={`${video ? "" : "mt-7 "}rounded-xl bg-surface p-5 ring-1 ring-line`}
            >
              <p className="text-[14px] font-semibold text-body">
                {r.estimateLabel}
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-ink tabular-nums">
                {cad(est.low, 0, locale)} – {cad(est.high, 0, locale)}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                {fmt(r.estimateNote, {
                  apr: percent(est.apr, locale),
                  months: est.months,
                })}
              </p>
            </div>
          )}

          <h2 className={`${video && !est ? "" : "mt-9 "}text-lg font-bold`}>
            {r.nextTitle}
          </h2>
          <ol className="mt-4 space-y-4">
            {r.steps.map(([lead, rest], i) => (
              <li key={lead} className="flex gap-3.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-600 font-display text-[13px] font-bold text-white">
                  {i + 1}
                </span>
                <p className="text-[15.5px] leading-relaxed text-body">
                  <strong className="text-ink">{lead}</strong>{" "}
                  {fmt(rest, { phone: answers.phone ?? "" })}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        {site.phone && (
          <a
            href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}
            className={buttonClass("primary", "lg")}
          >
            <Phone className="size-4" aria-hidden /> {r.call}
          </a>
        )}
        <Link
          href={ROUTES[locale].home}
          className={buttonClass("secondary", "lg")}
        >
          {r.home}
        </Link>
      </div>
    </div>
  );
}
