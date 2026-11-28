"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ArrowLeft, ArrowRight, Bus, Car, CarFront, Check, HelpCircle, Lock, Pencil, Phone, Truck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { site } from "@/config/site";
import { ROUTES, fmt, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { POSTAL_CODE, ageOn, formatPhone, phoneDigits, type Answers } from "@/lib/application";
import { budgetForMonthly, cad, percent, tierById } from "@/lib/finance";
import { readAttribution, track } from "@/lib/tracking";
import { buttonClass } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { LanguageSwitch } from "../layout/LanguageSwitch";
import { STEPS, answerText, type ChoiceStep, type Step } from "./steps";

const STORE_KEY = "ea-application";
const TYPING_MS = 650;
const ease = [0.16, 1, 0.3, 1] as const;

type Result = { reference: string; estimate: { low: number; high: number; apr: number; months: number } | null };
type Saved = { answers: Answers; step: number };
type Errors = Partial<Record<keyof Answers | "form", string>>;
type Ctx = { t: Dictionary; locale: Locale; newcomer: boolean };

const VEHICLE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  car: Car,
  suv: CarFront,
  truck: Truck,
  van: Bus,
  unsure: HelpCircle,
};

function initialState(params: URLSearchParams): Saved & { newcomer: boolean } {
  const newcomer = params.get("newcomer") === "1";
  const fromUrl: Answers = {};
  const vehicle = params.get("vehicle");
  if (vehicle && ["car", "suv", "truck", "van", "unsure"].includes(vehicle)) fromUrl.vehicle = vehicle as Answers["vehicle"];
  const credit = params.get("credit");
  if (credit) fromUrl.credit = tierById(credit).id as Answers["credit"];
  const employment = params.get("employment");
  if (employment && ["self-employed", "gig"].includes(employment)) fromUrl.employment = employment as Answers["employment"];
  const budget = Number(params.get("budget"));
  if (budget > 0) fromUrl.budget = budgetForMonthly(budget).id as Answers["budget"];

  let saved: Saved | null = null;
  try {
    saved = JSON.parse(window.sessionStorage.getItem(STORE_KEY) || "null");
  } catch {}

  if (saved && Object.keys(fromUrl).length === 0) return { ...saved, newcomer };
  return { answers: { ...(saved?.answers ?? {}), ...fromUrl }, step: fromUrl.vehicle ? 1 : 0, newcomer };
}

function Avatar() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-white shadow-sm" aria-hidden>
      <CarFront className="size-4" />
    </span>
  );
}

function BotLines({ lines, animate }: { lines: string[]; animate: boolean }) {
  return (
    <div className="flex items-end gap-2.5">
      <Avatar />
      <div className="flex min-w-0 flex-col items-start gap-1.5">
        {lines.map((line, i) => (
          <m.p
            key={line}
            initial={animate ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease, delay: animate ? i * 0.12 : 0 }}
            className="max-w-[34rem] rounded-2xl rounded-bl-md bg-white px-4 py-3 text-[15.5px] leading-relaxed text-ink shadow-[0_1px_2px_rgb(11_27_51/0.06)] ring-1 ring-line/80"
          >
            {line}
          </m.p>
        ))}
      </div>
    </div>
  );
}

function Typing({ label }: { label: string }) {
  return (
    <m.div className="flex items-end gap-2.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label={label}>
      <Avatar />
      <div className="flex gap-1.5 rounded-2xl rounded-bl-md bg-white px-4 py-4 ring-1 ring-line/80">
        <span className="size-2 animate-blink rounded-full bg-brand-400" />
        <span className="size-2 animate-blink rounded-full bg-brand-400 [animation-delay:0.15s]" />
        <span className="size-2 animate-blink rounded-full bg-brand-400 [animation-delay:0.3s]" />
      </div>
    </m.div>
  );
}

function UserBubble({ text, onEdit, editLabel }: { text: string; onEdit?: () => void; editLabel: string }) {
  return (
    <m.div className="flex flex-col items-end gap-1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}>
      <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-4 py-3 text-[15.5px] font-semibold text-white shadow-[var(--shadow-button)]">
        {text}
      </p>
      {onEdit && (
        <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 px-1 text-[13px] font-semibold text-muted hover:text-brand-600">
          <Pencil className="size-3" aria-hidden /> {editLabel}
        </button>
      )}
    </m.div>
  );
}

const inputClass =
  "h-14 w-full rounded-xl bg-white px-4 text-[17px] text-ink ring-1 ring-line outline-none transition-shadow placeholder:text-muted/70 focus:ring-2 focus:ring-brand-500 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-500";

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-[13px] font-semibold text-red-600">
      {msg}
    </p>
  );
}

function ChoiceInput({ step, ctx, value, onPick }: { step: ChoiceStep; ctx: Ctx; value?: string; onPick: (id: string) => void }) {
  const two = step.columns !== 1;
  return (
    <div role="radiogroup" aria-label={ctx.t.apply.chooseAnswer} className={`grid gap-2.5 ${two ? "grid-cols-2" : "grid-cols-1"} sm:gap-3`}>
      {step.options(ctx).map((o) => {
        const selected = value === o.id;
        const Icon = step.key === "vehicle" ? VEHICLE_ICONS[o.id] : null;
        const wide = o.label.length > 22;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onPick(o.id)}
            className={`flex min-h-[60px] items-center gap-3 rounded-xl px-4 py-3 text-left transition-[background-color,box-shadow,transform,color] duration-200 active:scale-[0.98] ${
              selected ? "bg-brand-600 text-white shadow-[var(--shadow-button)]" : "bg-white text-ink ring-1 ring-line hover:bg-brand-50 hover:ring-brand-300"
            } ${wide && two ? "col-span-2 sm:col-span-1" : ""}`}
          >
            {Icon && <Icon className={`size-5 shrink-0 ${selected ? "text-white" : "text-brand-600"}`} />}
            <span className="min-w-0">
              <span className="block text-[15px] leading-snug font-semibold">{o.label}</span>
              {o.detail && <span className={`block text-[13px] ${selected ? "text-white/80" : "text-muted"}`}>{o.detail}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Conversation() {
  const params = useSearchParams();
  const locale = useLocale();
  const t = useDict();
  const a11y = t.apply;
  const [boot] = useState(() => initialState(params));
  const [answers, setAnswers] = useState<Answers>(boot.answers);
  const [step, setStep] = useState(boot.step);
  const [shown, setShown] = useState(boot.step - 1);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const uid = useId();
  const ctx = useMemo<Ctx>(() => ({ t, locale, newcomer: boot.newcomer }), [t, locale, boot.newcomer]);

  const current: Step = STEPS[step];
  const typing = !result && shown < step;
  const progress = result ? 100 : Math.round((step / STEPS.length) * 100);

  useEffect(() => {
    track("apply_start", { locale });
  }, [locale]);

  useEffect(() => {
    if (shown >= step) return;
    const timer = window.setTimeout(() => setShown(step), firstRender.current && step === 0 ? 350 : TYPING_MS);
    return () => window.clearTimeout(timer);
  }, [step, shown]);

  useEffect(() => {
    if (result) return;
    try {
      window.sessionStorage.setItem(STORE_KEY, JSON.stringify({ answers, step }));
    } catch {}
  }, [answers, step, result]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [step, shown, result]);

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };

  const advance = (stepId: string) => {
    track("apply_step", { step: stepId, index: step + 1, locale });
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const editStep = (i: number) => {
    setStep(i);
    setShown(i);
    setErrors({});
  };

  const pick = (s: ChoiceStep, id: string) => {
    set(s.key, id as never);
    window.setTimeout(() => advance(s.id), 160);
  };

  async function submit(consent: boolean, marketingConsent: boolean) {
    if (!consent) {
      setErrors({ consent: a11y.errors.consent });
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...answers,
          locale,
          income: Number(answers.income),
          consent: true,
          marketingConsent,
          newcomer: boot.newcomer,
          attribution: readAttribution(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        const fields = (data.fields ?? {}) as Record<string, string>;
        const bad = (s: Step) =>
          s.kind === "choice"
            ? fields[s.key]
            : s.kind === "name"
              ? fields.firstName || fields.lastName
              : s.kind === "details"
                ? fields.postalCode || fields.dateOfBirth
                : s.kind === "income" || s.kind === "phone" || s.kind === "email"
                  ? fields[s.kind]
                  : undefined;
        const firstBad = STEPS.findIndex((s) => bad(s));
        setErrors({ form: a11y.errors.server });
        if (firstBad >= 0) editStep(firstBad);
        return;
      }
      try {
        window.sessionStorage.removeItem(STORE_KEY);
      } catch {}
      track("lead_submitted", { credit: answers.credit, budget: answers.budget, vehicle: answers.vehicle, timing: answers.timing, locale });
      setResult({ reference: data.reference, estimate: data.estimate });
    } catch {
      setErrors({ form: a11y.errors.network });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[linear-gradient(180deg,#f3f7fe_0%,#f8faff_40%,#fbfcfe_100%)]">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo className="h-7 w-auto" href={ROUTES[locale].home} label={t.common.home} />
          <div className="flex items-center gap-1.5 sm:gap-3">
            <span className="hidden items-center gap-1.5 text-[13px] font-semibold text-success-700 sm:inline-flex">
              <Lock className="size-3.5" aria-hidden /> {a11y.secure}
            </span>
            {step === 0 && !result && <LanguageSwitch />}
            {site.phone && (
              <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="inline-flex size-10 items-center justify-center rounded-xl text-ink ring-1 ring-line" aria-label={fmt(t.nav.call, { phone: site.phone })}>
                <Phone className="size-4" />
              </a>
            )}
            <Link href={ROUTES[locale].home} className="px-1 text-[14px] font-semibold text-muted hover:text-ink">
              {a11y.exit}
            </Link>
          </div>
        </div>
        <div className="h-1 bg-brand-50" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={a11y.progress}>
          <m.div className="h-full origin-left bg-brand-600" initial={false} animate={{ scaleX: progress / 100 }} transition={{ type: "spring", bounce: 0, visualDuration: 0.5 }} />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6 pb-40 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-5" aria-live="polite">
          {STEPS.slice(0, result ? STEPS.length - 1 : step).map((s, i) => (
            <div key={s.id} className="flex flex-col gap-3">
              <BotLines lines={s.ask(answers, ctx)} animate={false} />
              <UserBubble text={answerText(s, answers, ctx)} onEdit={result ? undefined : () => editStep(i)} editLabel={a11y.edit} />
            </div>
          ))}

          {!result && (
            <AnimatePresence mode="wait">
              {typing ? (
                <Typing key="typing" label={a11y.typing} />
              ) : (
                <m.div key={current.id} className="flex flex-col gap-4" initial={{ opacity: 1 }} animate={{ opacity: 1 }}>
                  <BotLines lines={current.ask(answers, ctx)} animate />
                  <m.div className="sm:pl-[42px]" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease, delay: 0.18 }}>
                    {errors.form && (
                      <p role="alert" className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-[14px] font-semibold text-red-700">
                        {errors.form}
                      </p>
                    )}
                    <StepInput
                      step={current}
                      ctx={ctx}
                      answers={answers}
                      errors={errors}
                      setErrors={setErrors}
                      set={set}
                      onPick={pick}
                      onNext={() => advance(current.id)}
                      onSubmit={submit}
                      submitting={submitting}
                      uid={uid}
                    />
                  </m.div>
                </m.div>
              )}
            </AnimatePresence>
          )}

          {result && <ResultCard result={result} answers={answers} ctx={ctx} />}
          <div ref={endRef} className="h-2" />
        </div>

        {!result && step > 0 && !typing && (
          <button type="button" onClick={() => editStep(step - 1)} className="mt-8 inline-flex items-center gap-1.5 text-[14px] font-semibold text-muted hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> {a11y.back}
          </button>
        )}
      </main>
    </div>
  );
}

function StepInput({
  step,
  ctx,
  answers,
  errors,
  setErrors,
  set,
  onPick,
  onNext,
  onSubmit,
  submitting,
  uid,
}: {
  step: Step;
  ctx: Ctx;
  answers: Answers;
  errors: Errors;
  setErrors: (e: Errors) => void;
  set: <K extends keyof Answers>(key: K, value: Answers[K]) => void;
  onPick: (s: ChoiceStep, id: string) => void;
  onNext: () => void;
  onSubmit: (consent: boolean, marketing: boolean) => void;
  submitting: boolean;
  uid: string;
}) {
  const { t, locale } = ctx;
  const f = t.apply.fields;
  const e = t.apply.errors;
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const firstField = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (step.kind !== "choice" && step.kind !== "review") firstField.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom > window.innerHeight - 16) {
        const target = step.kind === "review" ? rect.top - 120 : rect.bottom - window.innerHeight + 32;
        window.scrollBy({ top: target, behavior: "smooth" });
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [step]);

  return <div ref={wrapRef}>{renderInput()}</div>;

  function renderInput() {
    if (step.kind === "choice") return <ChoiceInput step={step} ctx={ctx} value={answers[step.key] as string} onPick={(id) => onPick(step, id)} />;

    const continueBtn = (
      <button type="submit" className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
        {t.apply.continue} <ArrowRight className="size-4" aria-hidden />
      </button>
    );

    if (step.kind === "income") {
      const id = `${uid}-income`;
      return (
        <form
          noValidate
          className="flex flex-col gap-3 sm:flex-row sm:items-start"
          onSubmit={(ev) => {
            ev.preventDefault();
            const n = Number(answers.income);
            if (!n || n < 200 || n > 100000) return setErrors({ income: e.income });
            onNext();
          }}
        >
          <div className="flex-1">
            <label htmlFor={id} className="sr-only">{f.income}</label>
            <div className="relative">
              {locale === "en" && <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[17px] font-semibold text-muted">$</span>}
              <input
                ref={firstField}
                id={id}
                inputMode="numeric"
                autoComplete="off"
                placeholder={locale === "fr" ? "3 500" : "3,500"}
                className={`${inputClass} ${locale === "en" ? "pl-8" : "pr-24"} tabular-nums`}
                value={answers.income ? Number(answers.income).toLocaleString(locale === "fr" ? "fr-CA" : "en-CA") : ""}
                onChange={(ev) => set("income", ev.target.value.replace(/\D/g, "").slice(0, 6))}
                aria-invalid={!!errors.income}
                aria-describedby={errors.income ? `${id}-err` : undefined}
              />
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[14px] text-muted">
                {locale === "fr" ? `$ ${f.perMonth}` : f.perMonth}
              </span>
            </div>
            <FieldError id={`${id}-err`} msg={errors.income} />
          </div>
          {continueBtn}
        </form>
      );
    }

    if (step.kind === "name") {
      return (
        <form
          noValidate
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(ev) => {
            ev.preventDefault();
            const errs: Errors = {};
            if (!answers.firstName?.trim()) errs.firstName = e.firstName;
            if (!answers.lastName?.trim()) errs.lastName = e.lastName;
            if (Object.keys(errs).length) return setErrors(errs);
            onNext();
          }}
        >
          <div>
            <label htmlFor={`${uid}-fn`} className="mb-1.5 block text-[14px] font-semibold text-ink">{f.firstName}</label>
            <input ref={firstField} id={`${uid}-fn`} autoComplete="given-name" autoCapitalize="words" className={inputClass} value={answers.firstName ?? ""} onChange={(ev) => set("firstName", ev.target.value)} aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? `${uid}-fn-err` : undefined} />
            <FieldError id={`${uid}-fn-err`} msg={errors.firstName} />
          </div>
          <div>
            <label htmlFor={`${uid}-ln`} className="mb-1.5 block text-[14px] font-semibold text-ink">{f.lastName}</label>
            <input id={`${uid}-ln`} autoComplete="family-name" autoCapitalize="words" className={inputClass} value={answers.lastName ?? ""} onChange={(ev) => set("lastName", ev.target.value)} aria-invalid={!!errors.lastName} aria-describedby={errors.lastName ? `${uid}-ln-err` : undefined} />
            <FieldError id={`${uid}-ln-err`} msg={errors.lastName} />
          </div>
          <div className="sm:col-span-2">{continueBtn}</div>
        </form>
      );
    }

    if (step.kind === "phone") {
      const id = `${uid}-phone`;
      return (
        <form
          noValidate
          className="flex flex-col gap-3 sm:flex-row sm:items-start"
          onSubmit={(ev) => {
            ev.preventDefault();
            if (!/^[2-9]\d{9}$/.test(phoneDigits(answers.phone ?? ""))) return setErrors({ phone: e.phone });
            onNext();
          }}
        >
          <div className="flex-1">
            <label htmlFor={id} className="sr-only">{f.phone}</label>
            <input ref={firstField} id={id} type="tel" inputMode="tel" autoComplete="tel-national" placeholder={locale === "fr" ? "(514) 555-0123" : "(416) 555-0123"} className={inputClass} value={answers.phone ?? ""} onChange={(ev) => set("phone", formatPhone(ev.target.value))} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id}-err` : undefined} />
            <FieldError id={`${id}-err`} msg={errors.phone} />
          </div>
          {continueBtn}
        </form>
      );
    }

    if (step.kind === "email") {
      const id = `${uid}-email`;
      return (
        <form
          noValidate
          className="flex flex-col gap-3 sm:flex-row sm:items-start"
          onSubmit={(ev) => {
            ev.preventDefault();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((answers.email ?? "").trim())) return setErrors({ email: e.email });
            onNext();
          }}
        >
          <div className="flex-1">
            <label htmlFor={id} className="sr-only">{f.email}</label>
            <input ref={firstField} id={id} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder={locale === "fr" ? "nom@exemple.com" : "name@example.com"} className={inputClass} value={answers.email ?? ""} onChange={(ev) => set("email", ev.target.value.trim())} aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-err` : undefined} />
            <FieldError id={`${id}-err`} msg={errors.email} />
          </div>
          {continueBtn}
        </form>
      );
    }

    if (step.kind === "details") {
      return (
        <form
          noValidate
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(ev) => {
            ev.preventDefault();
            const errs: Errors = {};
            if (!POSTAL_CODE.test((answers.postalCode ?? "").trim())) errs.postalCode = e.postalCode;
            const age = answers.dateOfBirth ? ageOn(answers.dateOfBirth) : -1;
            if (age < 0 || age > 100) errs.dateOfBirth = e.dateOfBirth;
            else if (age < 18) errs.dateOfBirth = e.underage;
            if (Object.keys(errs).length) return setErrors(errs);
            onNext();
          }}
        >
          <div>
            <label htmlFor={`${uid}-pc`} className="mb-1.5 block text-[14px] font-semibold text-ink">{f.postalCode}</label>
            <input ref={firstField} id={`${uid}-pc`} autoComplete="postal-code" autoCapitalize="characters" placeholder={locale === "fr" ? "H2X 1Y4" : "M5V 2T6"} maxLength={7} className={`${inputClass} uppercase`} value={answers.postalCode ?? ""} onChange={(ev) => set("postalCode", ev.target.value.toUpperCase())} aria-invalid={!!errors.postalCode} aria-describedby={errors.postalCode ? `${uid}-pc-err` : undefined} />
            <FieldError id={`${uid}-pc-err`} msg={errors.postalCode} />
          </div>
          <div>
            <label htmlFor={`${uid}-dob`} className="mb-1.5 block text-[14px] font-semibold text-ink">{f.dateOfBirth}</label>
            <input id={`${uid}-dob`} type="date" lang={locale === "fr" ? "fr-CA" : "en-CA"} autoComplete="bday" max={new Date().toISOString().slice(0, 10)} className={inputClass} value={answers.dateOfBirth ?? ""} onChange={(ev) => set("dateOfBirth", ev.target.value)} aria-invalid={!!errors.dateOfBirth} aria-describedby={errors.dateOfBirth ? `${uid}-dob-err` : undefined} />
            <FieldError id={`${uid}-dob-err`} msg={errors.dateOfBirth} />
          </div>
          <div className="sm:col-span-2">{continueBtn}</div>
        </form>
      );
    }

    // Review and consent
    const labels = t.apply.review.labels as Record<string, string>;
    const rows = STEPS.filter((s) => s.kind !== "review").map((s) => [labels[s.id], answerText(s, answers, ctx)] as const);

    return (
      <form
        noValidate
        onSubmit={(ev) => {
          ev.preventDefault();
          onSubmit(consent, marketing);
        }}
        className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-6"
      >
        <dl className="grid gap-x-6 gap-y-2.5 text-[14px] sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-line/70 pb-2 sm:block sm:border-0 sm:pb-0">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right font-semibold text-ink sm:text-left">{v}</dd>
            </div>
          ))}
        </dl>

        <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

        <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl bg-surface p-4 ring-1 ring-line">
          <input
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 accent-[var(--color-brand-600)]"
            checked={consent}
            onChange={(ev) => {
              setConsent(ev.target.checked);
              setErrors({});
            }}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${uid}-consent-err` : undefined}
          />
          <span className="text-[13px] leading-relaxed text-body">
            {fmt(t.apply.review.consent, { company: site.legalName, email: site.privacyEmail })}{" "}
            <Link href={ROUTES[locale].privacy} target="_blank" className="font-semibold text-brand-700 underline">
              {t.apply.review.privacyLink}
            </Link>
          </span>
        </label>
        <FieldError id={`${uid}-consent-err`} msg={errors.consent} />

        <label className="mt-3 flex cursor-pointer items-start gap-3 px-4">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--color-brand-600)]" checked={marketing} onChange={(ev) => setMarketing(ev.target.checked)} />
          <span className="text-[13px] leading-relaxed text-body">{t.apply.review.marketing}</span>
        </label>

        <button type="submit" disabled={submitting} aria-busy={submitting} className={buttonClass("primary", "lg", "mt-6 w-full")}>
          {submitting ? t.apply.review.submitting : t.apply.review.submit}
          {!submitting && <ArrowRight className="size-4" aria-hidden />}
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-muted">
          <Lock className="size-3.5" aria-hidden /> {t.apply.review.note}
        </p>
      </form>
    );
  }
}

function ResultCard({ result, answers, ctx }: { result: Result; answers: Answers; ctx: Ctx }) {
  const { t, locale } = ctx;
  const r = t.apply.result;
  const est = result.estimate;
  return (
    <m.div className="flex flex-col gap-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
      <BotLines lines={[fmt(r.done, { name: answers.firstName ?? "" })]} animate />
      <div className="overflow-hidden rounded-[1.5rem] bg-white shadow-[var(--shadow-float)] ring-1 ring-line sm:ml-[42px]">
        <div className="navy-glow px-6 py-7 text-white sm:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-600 px-2.5 py-1 text-[12px] font-bold">
            <Check className="size-3.5" strokeWidth={3} aria-hidden /> {r.received}
          </span>
          {est ? (
            <>
              <p className="mt-5 text-sm font-semibold text-white/70">{r.estimateLabel}</p>
              <p className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                {cad(est.low, 0, locale)} – {cad(est.high, 0, locale)}
              </p>
              <p className="mt-2 text-[13px] text-white/60">{fmt(r.estimateNote, { apr: percent(est.apr, locale), months: est.months })}</p>
            </>
          ) : (
            <p className="mt-5 font-display text-2xl font-bold">{r.fallback}</p>
          )}
        </div>
        <div className="px-6 py-6 sm:px-8">
          <h2 className="text-lg font-bold">{r.nextTitle}</h2>
          <ol className="mt-4 space-y-4">
            {r.steps.map(([title, body], i) => (
              <li key={title} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 font-display text-[13px] font-bold text-brand-700">{i + 1}</span>
                <p className="text-[15px] leading-relaxed">
                  <span className="font-semibold text-ink">{title}</span> {fmt(body, { phone: formatPhone(answers.phone ?? "") })}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[13px] text-muted">
            {r.reference} <span className="font-semibold text-ink">{result.reference}</span>
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {site.phone && (
              <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className={buttonClass("primary", "lg")}>
                <Phone className="size-4" aria-hidden /> {r.call}
              </a>
            )}
            <Link href={ROUTES[locale].home} className={buttonClass("secondary", "lg")}>
              {r.home}
            </Link>
          </div>
        </div>
      </div>
    </m.div>
  );
}
