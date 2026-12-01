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
import { site, sitePhone } from "@/config/site";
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
  VEHICLE_IDS,
  ageOn,
  formatPhone,
  phoneDigits,
  type Answers,
  type FieldName,
} from "@/lib/application";
import { CREDIT_TIERS, cad } from "@/lib/finance";
import { readAttribution, track } from "@/lib/tracking";
import { LanguageSwitch } from "../layout/LanguageSwitch";
import { buttonClass } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { AddressField, type Address } from "./AddressField";
import { ChoiceTiles } from "./ChoiceTiles";
import { ThankYouVideo } from "./ThankYouVideo";
import { FieldError, MoneyInput, SelectGroup, TextInput, inputClass } from "./Fields";

const STORE_KEY = "ea-application-v3";
const NOTIFIED_KEY = "ea-partial-notified"; // leadId whose "partial lead" email was already requested
const CRM_SENT_KEY = "ea-crm-sent"; // leadId already sent to the CRM (partial on leave, or complete)
/** Pause after a tap so the visitor sees their choice before the next question. */
const PICK_DELAY_MS = 260;
/** Seconds before "Text me a new code" can be tapped again. */
const RESEND_S = 30;
/** A texted code stays valid this long, so going Back and forward doesn't text again. */
const CODE_LIFE_MS = 9 * 60 * 1000;
/** Current time, for event handlers (kept out of render). */
const clock = () => Date.now();

/** The four sections the CRM knows about (partial saves report how many are done). */
const SECTION_NAMES = ["vehicle", "contact", "home", "income"];

type Ctx = { phoneCheck: boolean };

/** One question per screen, in order. `when` hides a question that doesn't apply. */
const QUESTIONS = [
  { id: "vehicle", section: 0, fields: ["vehicle"] },
  { id: "budget", section: 0, fields: ["budget"] },
  { id: "credit", section: 0, fields: ["credit"] },
  { id: "name", section: 1, fields: ["firstName", "lastName"] },
  { id: "email", section: 1, fields: ["email"] },
  { id: "phone", section: 1, fields: ["phone"] },
  // The texted code, when Twilio is set up and this number isn't verified yet.
  { id: "phoneCode", section: 1, fields: [], when: (a: Answers, c: Ctx) => c.phoneCheck && phoneDigits(a.phone ?? "") !== a.verifiedPhone },
  { id: "address", section: 2, fields: ["street", "unit", "city", "province", "postalCode", "placeId"] },
  { id: "housing", section: 2, fields: ["housing"] },
  { id: "housingCost", section: 2, fields: ["housingCost"] },
  { id: "residence", section: 2, fields: ["residenceYears", "residenceMonths"] },
  { id: "dateOfBirth", section: 2, fields: ["dateOfBirth"] },
  { id: "employment", section: 3, fields: ["employment"] },
  { id: "employer", section: 3, fields: ["employer", "jobTitle"], when: (a: Answers) => Boolean(a.employment && EMPLOYED.has(a.employment)) },
  { id: "employmentTime", section: 3, fields: ["employmentYears", "employmentMonths"] },
  { id: "income", section: 3, fields: ["income"] },
  { id: "consent", section: 3, fields: [] },
] as const satisfies readonly { id: string; section: number; fields: readonly FieldName[]; when?: (a: Answers, c: Ctx) => boolean }[];

type Question = (typeof QUESTIONS)[number];
type QId = Question["id"];

const visibleFor = (a: Answers, c: Ctx): Question[] => QUESTIONS.filter((q) => !("when" in q) || q.when(a, c));
/** The first question after `id` (in the full order) that applies, even if `id` itself no longer does. */
const nextAfter = (id: QId, a: Answers, c: Ctx): Question | undefined => {
  const from = QUESTIONS.findIndex((q) => q.id === id);
  return visibleFor(a, c).find((q) => QUESTIONS.findIndex((x) => x.id === q.id) > from);
};
const questionFor = (field: FieldName): QId => (QUESTIONS.find((q) => (q.fields as readonly string[]).includes(field)) ?? QUESTIONS[0]).id;

type ErrorKey = FieldName | "address" | "residence" | "employmentTime" | "consent";
type Errors = Partial<Record<ErrorKey, string>>;
type Dob = { y: string; m: string; d: string };
type Result = {
  reference: string;
  estimate: { low: number; high: number; apr: number; months: number } | null;
};
type Saved = {
  leadId: string;
  q: QId;
  answers: Answers;
  dob: Dob;
  manual: boolean;
};

const VEHICLE_ICONS = { car: Car, suv: CarFront, truck: Truck, van: Bus, unsure: HelpCircle };
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

function newLeadId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ ((Math.random() * 16) >> (+c / 4))).toString(16));
}

function initialState(params: URLSearchParams): Saved {
  let saved: Saved | null = null;
  try {
    saved = JSON.parse(window.sessionStorage.getItem(STORE_KEY) || "null");
  } catch {}
  const savedQ = saved?.q;
  if (saved && !QUESTIONS.some((q) => q.id === savedQ)) saved = null;
  const base: Saved = saved ?? {
    leadId: newLeadId(),
    q: "vehicle",
    answers: { budget: "400" },
    dob: { y: "", m: "", d: "" },
    manual: false,
  };
  // Pre-fills from the homepage (?vehicle=, ?credit=, ?budget=, ?employment=).
  const a = { ...base.answers };
  const given = new Set<QId>();
  const vehicle = params.get("vehicle");
  if (vehicle && (VEHICLE_IDS as readonly string[]).includes(vehicle)) {
    a.vehicle = vehicle;
    given.add("vehicle");
  }
  const budget = Math.round(Number(params.get("budget")) / BUDGET_STEP) * BUDGET_STEP;
  if (budget) {
    a.budget = String(Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, budget)));
    given.add("budget");
  }
  const credit = params.get("credit");
  if (credit && CREDIT_TIERS.some((t) => t.id === credit)) {
    a.credit = credit;
    given.add("credit");
  }
  const employment = params.get("employment");
  if (employment && (EMPLOYMENT_IDS as readonly string[]).includes(employment)) a.employment = employment;
  // A fresh visit skips the opening questions the homepage already answered.
  const q = saved ? base.q : ((["vehicle", "budget", "credit"] as const).find((id) => !given.has(id)) ?? "name");
  return { ...base, q, answers: a };
}

const dobString = (d: Dob) => (d.y && d.m && d.d ? `${d.y}-${d.m.padStart(2, "0")}-${d.d.padStart(2, "0")}` : "");

export function ApplicationForm({ phoneCheck = false }: { phoneCheck?: boolean }) {
  const locale = useLocale();
  const dict = useDict();
  const t = dict.apply;
  const f = t.fields;
  const params = useSearchParams();

  const [init] = useState(() => initialState(params));
  const [leadId] = useState(init.leadId);
  const [current, setCurrent] = useState<QId>(init.q);
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const [answers, setAnswers] = useState<Answers>(init.answers);
  const [dob, setDob] = useState<Dob>(init.dob);
  const [manual, setManual] = useState(init.manual);
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);
  const pickTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const moved = useRef(false);
  // Text-code check
  const ctx: Ctx = { phoneCheck };
  const [otp, setOtp] = useState("");
  const [otpBusy, setOtpBusy] = useState<"sending" | "checking" | null>(null);
  const [otpError, setOtpError] = useState("");
  const [sentAt, setSentAt] = useState<number | null>(null);
  const [now, setNow] = useState(clock);
  const sentTo = useRef("");

  const visible = visibleFor(answers, ctx);
  // A question can disappear (e.g. "Where do you work?" after changing income type): land on the next one.
  const index = (() => {
    const i = visible.findIndex((q) => q.id === current);
    if (i >= 0) return i;
    const order = QUESTIONS.findIndex((q) => q.id === current);
    const next = visible.findIndex((q) => QUESTIONS.findIndex((x) => x.id === q.id) > order);
    return next >= 0 ? next : visible.length - 1;
  })();
  const question = visible[index];
  const isLast = index === visible.length - 1;

  const set = (patch: Partial<Answers>) => {
    setAnswers((a) => ({ ...a, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      for (const k of Object.keys(patch)) delete next[k as ErrorKey];
      return next;
    });
    setSummary("");
  };

  // Remember progress for this tab (survives a reload).
  useEffect(() => {
    if (result) return;
    try {
      window.sessionStorage.setItem(STORE_KEY, JSON.stringify({ leadId, q: question.id, answers, dob, manual } satisfies Saved));
    } catch {}
  }, [leadId, question.id, answers, dob, manual, result]);

  useEffect(() => {
    track("apply_start", { locale });
  }, [locale]);

  useEffect(() => () => clearTimeout(pickTimer.current), []);

  // After moving to a new question, put the cursor in its first text box (not on first
  // load, so the phone keyboard doesn't jump up the moment the page opens). Dropdowns are
  // never focused here: on phones that opens the picker over the question before it can
  // be read. Questions without a text box focus their heading, for screen readers.
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const card = cardRef.current;
    const first = card?.querySelector<HTMLElement>("input:not([type=hidden]):not(.hidden), select, [aria-pressed=true]");
    const el = first && first.tagName !== "SELECT" ? first : card?.querySelector<HTMLElement>("h1");
    el?.focus({ preventScroll: true });
  }, [question.id]);

  // ---------- The CRM hears about each application once ----------
  // Every lead the CRM webhook receives starts its automation (a new opportunity and a text
  // to the applicant), so each applicant is sent exactly once:
  //  - they submit: the complete application (submit());
  //  - they entered a phone number and then leave (close the tab, switch apps, lock the
  //    phone): one partial lead with everything filled in so far.
  // Leaving from the text-code step only counts if the page closes, since reading the code
  // often means switching to Messages and coming straight back.
  const full = useCallback((): Answers => ({ ...answers, dateOfBirth: dobString(dob) || undefined }), [answers, dob]);
  const hasContact = Boolean(answers.firstName?.trim() || answers.lastName?.trim() || answers.email?.trim() || answers.phone?.trim());
  const hasPhone = FIELD_RULES.phone.safeParse(answers.phone ?? "").success;
  const sectionsDone = question.section;
  const crmSent = useRef(false);
  const markCrmSent = useCallback(() => {
    crmSent.current = true;
    try {
      window.sessionStorage.setItem(CRM_SENT_KEY, leadId);
    } catch {}
  }, [leadId]);

  const sendPartialOnLeave = useCallback(
    (closing: boolean) => {
      if (result || submitting || !hasPhone || crmSent.current) return;
      try {
        if (window.sessionStorage.getItem(CRM_SENT_KEY) === leadId) return;
      } catch {}
      if (!closing && question.id === "phoneCode") return;
      markCrmSent();
      const body = JSON.stringify({
        leadId,
        stage: "partial",
        step: sectionsDone,
        final: true,
        data: { ...full(), locale, company: honeypot, attribution: readAttribution() },
      });
      if (typeof navigator.sendBeacon === "function" && navigator.sendBeacon("/api/leads", new Blob([body], { type: "application/json" }))) return;
      fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    },
    [result, submitting, hasPhone, leadId, question.id, markCrmSent, sectionsDone, full, locale, honeypot],
  );

  useEffect(() => {
    const hidden = () => document.visibilityState === "hidden" && sendPartialOnLeave(false);
    const closing = () => sendPartialOnLeave(true);
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", closing);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", closing);
    };
  }, [sendPartialOnLeave]);

  // The moment a phone number is in, ask the server to email the team once ("Partial lead,
  // call now"), so a visitor who stops here can still be called. Email only: the CRM isn't
  // told until they submit or leave. Once per application, even across reloads.
  const notifiedTeam = useRef(false);
  const notifyTeam = (a: Answers, stepsDone: number) => {
    if (result || notifiedTeam.current) return;
    try {
      if (window.sessionStorage.getItem(NOTIFIED_KEY) === leadId) return;
      window.sessionStorage.setItem(NOTIFIED_KEY, leadId);
    } catch {}
    notifiedTeam.current = true;
    const body = JSON.stringify({
      leadId,
      stage: "partial",
      step: stepsDone,
      notify: true,
      data: { ...a, dateOfBirth: dobString(dob) || undefined, locale, company: honeypot, attribution: readAttribution() },
    });
    fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  };

  // ---------- Validation, one question at a time ----------
  function validate(id: QId, a: Answers = full()): Errors {
    const e: Errors = {};
    const msg = (k: string) => (t.errors as Record<string, string>)[k];
    const bad = (k: FieldName) => !FIELD_RULES[k].safeParse(a[k] ?? "").success;
    const check = (...keys: FieldName[]) => keys.forEach((k) => bad(k) && (e[k] = msg(k)));
    switch (id) {
      case "vehicle":
      case "credit":
      case "email":
      case "phone":
      case "housing":
      case "housingCost":
      case "employment":
      case "income":
        check(id);
        break;
      case "budget": // the slider can't hold an invalid amount
        break;
      case "name":
        check("firstName", "lastName");
        break;
      case "address":
        check("street", "city", "province", "postalCode");
        if (Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) && !manual && (e.street || e.city || e.province || e.postalCode)) {
          for (const k of ["street", "city", "province", "postalCode"] as const) delete e[k];
          e.address = t.errors.address;
        }
        break;
      case "residence":
        if (bad("residenceYears") || bad("residenceMonths")) e.residence = t.errors.residence;
        break;
      case "dateOfBirth": {
        const v = dobString(dob);
        if (!v) e.dateOfBirth = t.errors.dateOfBirth;
        else if (ageOn(v) < 18) e.dateOfBirth = t.errors.underage;
        break;
      }
      case "employer":
        if (!a.employer?.trim()) e.employer = t.errors.employer;
        if (!a.jobTitle?.trim()) e.jobTitle = t.errors.jobTitle;
        break;
      case "employmentTime":
        if (bad("employmentYears") || bad("employmentMonths")) e.employmentTime = t.errors.residence;
        break;
      case "consent":
        if (!a.consent) e.consent = t.errors.consent;
        break;
    }
    return e;
  }

  const showErrors = (e: Errors) => {
    setErrors(e);
    requestAnimationFrame(() => {
      const el = cardRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      // Show a dropdown with an error rather than focusing it, which would open its picker on phones.
      if (el?.tagName === "SELECT") el.scrollIntoView({ block: "center", behavior: "smooth" });
      else el?.focus({ preventScroll: true });
    });
  };

  const goTo = (id: QId, direction: "forward" | "back") => {
    moved.current = true;
    setDir(direction);
    setCurrent(id);
    setErrors({});
    setSummary("");
  };

  /** Move past `from`, given the answers as they now stand. */
  const advance = (from: Question, a: Answers) => {
    const next = nextAfter(from.id, a, ctx);
    if (!next) return;
    track("apply_question", { question: from.id, index: QUESTIONS.findIndex((q) => q.id === from.id) + 1, locale });
    if (next.section > from.section) {
      track("apply_step", { step: SECTION_NAMES[from.section], index: from.section + 1, locale });
    }
    if (from.id === "phone") {
      track("lead_contact_captured", { locale });
      notifyTeam(a, from.section);
    }
    if (next.id === "phoneCode") {
      const digits = phoneDigits(a.phone ?? "");
      // Text a code, unless one went to this number moments ago and is still good.
      if (sentTo.current !== digits || !sentAt || clock() - sentAt > CODE_LIFE_MS) void sendCode(digits);
    }
    goTo(next.id, "forward");
  };

  // ---------- Text-code check ----------
  const verifyMsg = (error: string) => (t.verify.errors as Record<string, string>)[error] ?? t.verify.errors.generic;
  const callVerify = (payload: Record<string, string>) =>
    fetch("/api/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leadId, locale, ...payload }) })
      .then((r) => r.json())
      .catch(() => ({ ok: false, error: "generic" }));

  /** The number is done: verified, or texts were unavailable (the lead goes through marked unverified). */
  const passPhone = (token: string | undefined, digits: string) => {
    const patch = { phoneToken: token, verifiedPhone: digits };
    set(patch);
    setOtp("");
    advance(QUESTIONS.find((q) => q.id === "phoneCode")!, { ...full(), ...patch });
  };

  async function sendCode(digits: string) {
    setOtpBusy("sending");
    setOtpError("");
    setOtp("");
    const json = await callVerify({ action: "send", phone: digits });
    setOtpBusy(null);
    if (json.ok) {
      sentTo.current = digits;
      const at = clock();
      setSentAt(at);
      setNow(at);
      track("phone_code_sent", { locale });
      return;
    }
    if (json.error === "unavailable" || json.error === "disabled") return passPhone(json.token, digits);
    setOtpError(verifyMsg(json.error));
    track("phone_code_failed", { reason: json.error, step: "send", locale });
  }

  async function checkOtp(code: string) {
    const digits = phoneDigits(answers.phone ?? "");
    if (!/^\d{6}$/.test(code)) return setOtpError(t.verify.errors.wrong);
    setOtpBusy("checking");
    setOtpError("");
    const json = await callVerify({ action: "check", phone: digits, code });
    setOtpBusy(null);
    if (json.ok && json.token) {
      track("phone_verified", { locale });
      return passPhone(json.token, digits);
    }
    if (json.error === "unavailable" || json.error === "disabled") return passPhone(json.token, digits);
    setOtp("");
    setOtpError(verifyMsg(json.error));
    track("phone_code_failed", { reason: json.error, step: "check", locale });
    requestAnimationFrame(() => cardRef.current?.querySelector<HTMLInputElement>("#otp")?.focus());
  }

  // Count down to "Text me a new code".
  useEffect(() => {
    if (question.id !== "phoneCode" || !sentAt) return;
    const id = setInterval(() => setNow(clock()), 1000);
    return () => clearInterval(id);
  }, [question.id, sentAt]);
  const wait = sentAt ? Math.min(RESEND_S, Math.max(0, RESEND_S - Math.floor((now - sentAt) / 1000))) : 0;

  const next = () => {
    if (question.id === "phoneCode") return void checkOtp(otp);
    const e = validate(question.id);
    if (Object.keys(e).length) return showErrors(e);
    advance(question, full());
  };

  const back = () => {
    clearTimeout(pickTimer.current);
    if (index > 0) goTo(visible[index - 1].id, "back");
  };

  /** A tap on a choice answers the question and moves on. */
  const pick = (patch: Partial<Answers>) => {
    set(patch);
    clearTimeout(pickTimer.current);
    const from = question;
    const a = { ...full(), ...patch };
    pickTimer.current = setTimeout(() => advance(from, a), PICK_DELAY_MS);
  };

  const submit = async () => {
    const e = validate("consent");
    if (Object.keys(e).length) return showErrors(e);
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
          data: { ...full(), locale, company: honeypot, attribution: readAttribution() },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 422 && json.fields?.phone === "verify") {
        // The phone check is missing or out of date: text a fresh code.
        set({ phoneToken: undefined, verifiedPhone: undefined });
        goTo("phoneCode", "back");
        void sendCode(phoneDigits(answers.phone ?? ""));
        return;
      }
      if (res.status === 422 && json.fields) {
        // Take them back to the first question with a problem.
        const keys = Object.keys(json.fields) as FieldName[];
        const target = visible.find((q) => keys.some((k) => questionFor(k) === q.id));
        if (target) goTo(target.id, "back");
        setTimeout(() => showErrors(Object.fromEntries(keys.map((k) => [k, (t.errors as Record<string, string>)[k] ?? json.fields[k]]))));
        return;
      }
      if (!res.ok) throw new Error();
      markCrmSent(); // the complete application went to the CRM: nothing more on leave
      setResult({ reference: json.reference, estimate: json.estimate ?? null });
      try {
        window.sessionStorage.removeItem(STORE_KEY);
      } catch {}
      track("lead_submitted", {
        // Unique per application: use it as the conversion's transaction ID in Tag Manager,
        // so a resubmit or reload can't count the same lead twice.
        lead_id: leadId,
        vehicle: answers.vehicle,
        credit: answers.credit,
        budget: Number(answers.budget),
        employment: answers.employment,
        locale,
      });
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    } catch {
      setSummary(t.errors.network);
    } finally {
      setSubmitting(false);
    }
  };

  // ---------- Field helpers ----------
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
  const months = range(0, 11).map((n) => ({ value: String(n), label: `${n} ${locale === "fr" ? "mois" : n === 1 ? "month" : "months"}` }));
  const thisYear = new Date().getFullYear();
  const monthNames = range(1, 12).map((m) => ({
    value: String(m),
    label: new Intl.DateTimeFormat(locale === "fr" ? "fr-CA" : "en-CA", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2000, m - 1, 1))),
  }));
  const setDobPart = (part: keyof Dob) => (v: string) => {
    setDob((d) => ({ ...d, [part]: v }));
    setErrors((e) => ({ ...e, dateOfBirth: undefined }));
  };
  const dobDay = { label: locale === "fr" ? "Jour" : "Day", name: "dobDay", autoComplete: "bday-day", value: dob.d, onChange: setDobPart("d"), options: range(1, 31).map((n) => ({ value: String(n), label: String(n) })) };
  const dobMonth = { label: locale === "fr" ? "Mois" : "Month", name: "dobMonth", autoComplete: "bday-month", value: dob.m, onChange: setDobPart("m"), options: monthNames };
  const dobYear = {
    label: locale === "fr" ? "Année" : "Year",
    name: "dobYear",
    autoComplete: "bday-year",
    value: dob.y,
    onChange: setDobPart("y"),
    options: range(thisYear - 100, thisYear - 18).reverse().map((n) => ({ value: String(n), label: String(n) })),
  };
  const timeParts = (y: "residenceYears" | "employmentYears", m: "residenceMonths" | "employmentMonths", err: "residence" | "employmentTime") => [
    { label: f.years, name: y, value: answers[y] ?? "", onChange: (v: string) => (set({ [y]: v }), setErrors((e) => ({ ...e, [err]: undefined }))), options: years },
    { label: f.months, name: m, value: answers[m] ?? "", onChange: (v: string) => (set({ [m]: v }), setErrors((e) => ({ ...e, [err]: undefined }))), options: months },
  ];
  const budget = Number(answers.budget ?? 400);
  const fill = ((budget - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100;
  const name = answers.firstName?.trim() ?? "";
  const copy = t.q[question.id];
  const title = question.id === "employer" && answers.employment === "self-employed" ? t.q.employer.titleBusiness : fmt(copy.title, { name });
  const usesTiles = ["vehicle", "credit", "housing", "employment"].includes(question.id);
  // Share of questions already answered, so it reads 0% on the first screen and climbs as you go.
  const percent = Math.round((index / visible.length) * 100);
  const progress = fmt(t.progress, { pct: percent });

  return (
    <div className="min-h-dvh bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo className="h-7 w-auto" href={ROUTES[locale].home} label={dict.common.home} priority />
          <div className="flex items-center gap-1 sm:gap-3">
            <span className="hidden items-center gap-1.5 text-[14px] font-semibold text-success-700 sm:inline-flex">
              <Lock className="size-4" aria-hidden /> {t.secure}
            </span>
            <LanguageSwitch />
            <Link href={ROUTES[locale].home} className="rounded-lg px-2.5 py-2 text-[14px] font-semibold text-body hover:bg-surface hover:text-ink">
              {t.exit}
            </Link>
          </div>
        </div>
      </header>

      {!result && (
        <div className="border-b border-success-600/15 bg-success-50">
          <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3 sm:px-6">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success-600 text-white">
              <ShieldCheck className="size-5" aria-hidden />
            </span>
            <p className="text-[14.5px] leading-snug text-success-700 sm:text-[15px]">
              <strong className="font-bold">{t.soft.banner}</strong> <span className="hidden sm:inline">{t.soft.bannerSub}</span>
            </p>
          </div>
        </div>
      )}

      {result ? (
        <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
          <div className="rounded-2xl bg-white shadow-[0_1px_3px_rgb(11_27_51/0.06)] ring-1 ring-line">
            <Done answers={answers} />
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-2xl px-4 pt-5 pb-10 sm:px-6 sm:pt-8">
          {/* Back, where you are, and saved status */}
          <div className="flex h-10 items-center justify-between gap-3">
            {index > 0 ? (
              <button type="button" onClick={back} className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-[15px] font-semibold text-brand-700 hover:bg-white">
                <ArrowLeft className="size-4" aria-hidden /> {t.back}
              </button>
            ) : (
              <span />
            )}
            <span className="flex items-center gap-3 text-[13px] font-semibold">
              {/* Progress is kept in this tab (sessionStorage) once they've started giving details. */}
              {hasContact && (
                <span className="inline-flex items-center gap-1.5 text-success-700" role="status">
                  <CloudCheck className="size-4" aria-hidden /> <span className="hidden sm:inline">{t.saved}</span>
                </span>
              )}
              <span className="text-muted tabular-nums">{progress}</span>
            </span>
          </div>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-label={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            {/* A sliver of bar on the first screen, so it reads as a progress bar rather than an empty line. */}
            <div className="h-full rounded-full bg-brand-600 transition-[width] duration-500 ease-out" style={{ width: `${Math.max(percent, 3)}%` }} />
          </div>

          <div ref={cardRef} className="mt-5 rounded-2xl bg-white px-5 py-7 shadow-[0_1px_3px_rgb(11_27_51/0.06)] ring-1 ring-line sm:px-10 sm:py-10">
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (isLast) submit();
                else next();
              }}
            >
              <div key={question.id} className={dir === "forward" ? "animate-[q-forward_0.32s_ease-out_both]" : "animate-[q-back_0.32s_ease-out_both]"}>
                <h1 id="question-title" tabIndex={-1} className="text-[1.65rem] leading-tight font-extrabold outline-none sm:text-[2.1rem]">
                  {title}
                </h1>
                <p className="mt-2 text-[15.5px] leading-relaxed text-body">{fmt(copy.help, { name, phone: answers.phone ?? "" })}</p>

                {summary && (
                  <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[15px] font-medium text-red-700">
                    {summary}
                  </p>
                )}

                <div className="mt-7 space-y-5">
                  {question.id === "vehicle" && (
                    <ChoiceTiles
                      layout="tiles"
                      labelledBy="question-title"
                      errorId="vehicle-err"
                      value={answers.vehicle ?? ""}
                      onPick={(v) => pick({ vehicle: v })}
                      error={errors.vehicle}
                      options={VEHICLE_IDS.map((v) => ({ value: v, label: t.options.vehicle[v], icon: VEHICLE_ICONS[v] }))}
                    />
                  )}

                  {question.id === "budget" && (
                    <div className="rounded-2xl bg-surface px-5 py-6 ring-1 ring-line sm:px-7">
                      <label htmlFor="budget" className="sr-only">
                        {f.budget}
                      </label>
                      <p className="text-center font-display text-4xl font-extrabold text-ink tabular-nums sm:text-5xl" aria-hidden>
                        {cad(budget, 0, locale)}
                        <span className="text-xl font-bold text-muted sm:text-2xl"> / {dict.money.mo}</span>
                      </p>
                      <input
                        id="budget"
                        type="range"
                        className="range mt-5"
                        min={BUDGET_MIN}
                        max={BUDGET_MAX}
                        step={BUDGET_STEP}
                        value={budget}
                        onChange={(e) => set({ budget: e.target.value })}
                        aria-valuetext={fmt(f.budgetValue, { amount: cad(budget, 0, locale) })}
                        style={{ ["--fill" as string]: `${fill}%` }}
                      />
                      <div className="mt-1 flex justify-between text-[13px] text-muted">
                        <span>{cad(BUDGET_MIN, 0, locale)}</span>
                        <span>{cad(BUDGET_MAX, 0, locale)}+</span>
                      </div>
                    </div>
                  )}

                  {question.id === "credit" && (
                    <ChoiceTiles
                      labelledBy="question-title"
                      errorId="credit-err"
                      value={answers.credit ?? ""}
                      onPick={(v) => pick({ credit: v })}
                      error={errors.credit}
                      options={CREDIT_TIERS.map((c) => ({
                        value: c.id,
                        label: dict.credit[c.id as keyof typeof dict.credit] as string,
                        sub: (dict.credit.ranges as Record<string, string>)[c.id],
                      }))}
                    />
                  )}

                  {question.id === "name" && (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextInput label={f.firstName} name="firstName" autoComplete="given-name" value={answers.firstName ?? ""} onChange={(v) => set({ firstName: v })} error={errors.firstName} />
                      <TextInput label={f.lastName} name="lastName" autoComplete="family-name" value={answers.lastName ?? ""} onChange={(v) => set({ lastName: v })} error={errors.lastName} />
                    </div>
                  )}

                  {question.id === "email" && (
                    <TextInput label={f.email} name="email" type="email" autoComplete="email" inputMode="email" value={answers.email ?? ""} onChange={(v) => set({ email: v })} error={errors.email} />
                  )}

                  {question.id === "phone" && (
                    <>
                      <TextInput
                        label={f.phone}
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
                        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden /> {t.saveNote}
                      </p>
                    </>
                  )}

                  {question.id === "phoneCode" && (
                    <div>
                      <label htmlFor="otp" className="mb-1.5 block text-[15px] font-semibold text-ink">
                        {t.verify.label}
                      </label>
                      <input
                        id="otp"
                        name="otp"
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        readOnly={otpBusy === "checking"}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                          setOtp(v);
                          setOtpError("");
                          if (v.length === 6) void checkOtp(v);
                        }}
                        aria-invalid={Boolean(otpError) || undefined}
                        aria-describedby={otpError ? "otp-err" : undefined}
                        className={`${inputClass(Boolean(otpError))} h-14 max-w-60 text-center font-display text-2xl font-bold tracking-[0.45em] tabular-nums`}
                      />
                      <FieldError id="otp-err" message={otpError} />
                      <p role="status" className="mt-2 min-h-5 text-[14px] text-muted">
                        {otpBusy === "sending" ? t.verify.sending : otpBusy === "checking" ? t.verify.checking : ""}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
                        <button
                          type="button"
                          onClick={() => void sendCode(phoneDigits(answers.phone ?? ""))}
                          disabled={wait > 0 || otpBusy !== null}
                          className="text-brand-700 hover:text-brand-800 disabled:cursor-default disabled:text-muted"
                        >
                          {wait > 0 ? fmt(t.verify.resendIn, { s: wait }) : t.verify.resend}
                        </button>
                        <button type="button" onClick={back} className="text-brand-700 hover:text-brand-800">
                          {t.verify.change}
                        </button>
                      </div>
                    </div>
                  )}

                  {question.id === "address" && (
                    <AddressField
                      locale={locale}
                      t={t}
                      value={address}
                      onChange={(patch) => set(patch)}
                      manual={manual}
                      setManual={setManual}
                      errors={{ address: errors.address, street: errors.street, city: errors.city, province: errors.province, postalCode: errors.postalCode }}
                    />
                  )}

                  {question.id === "housing" && (
                    <ChoiceTiles
                      labelledBy="question-title"
                      errorId="housing-err"
                      value={answers.housing ?? ""}
                      onPick={(v) => pick({ housing: v })}
                      error={errors.housing}
                      options={HOUSING_IDS.map((h) => ({ value: h, label: t.options.housing[h] }))}
                    />
                  )}

                  {question.id === "housingCost" && (
                    <MoneyInput label={f.housingCost} name="housingCost" value={answers.housingCost ?? ""} onChange={(v) => set({ housingCost: v })} error={errors.housingCost} />
                  )}

                  {question.id === "residence" && <SelectGroup legend={f.timeAtAddress} error={errors.residence} parts={timeParts("residenceYears", "residenceMonths", "residence")} />}

                  {question.id === "dateOfBirth" && (
                    <SelectGroup legend={f.dateOfBirth} error={errors.dateOfBirth} parts={locale === "fr" ? [dobDay, dobMonth, dobYear] : [dobMonth, dobDay, dobYear]} />
                  )}

                  {question.id === "employment" && (
                    <ChoiceTiles
                      labelledBy="question-title"
                      errorId="employment-err"
                      value={answers.employment ?? ""}
                      onPick={(v) => pick({ employment: v })}
                      error={errors.employment}
                      options={EMPLOYMENT_IDS.map((e) => ({ value: e, label: t.options.employment[e] }))}
                    />
                  )}

                  {question.id === "employer" && (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextInput
                        label={answers.employment === "self-employed" ? f.business : f.employer}
                        name="employer"
                        autoComplete="organization"
                        value={answers.employer ?? ""}
                        onChange={(v) => set({ employer: v })}
                        error={errors.employer}
                      />
                      <TextInput label={f.jobTitle} name="jobTitle" autoComplete="organization-title" value={answers.jobTitle ?? ""} onChange={(v) => set({ jobTitle: v })} error={errors.jobTitle} />
                    </div>
                  )}

                  {question.id === "employmentTime" && (
                    <SelectGroup legend={f.timeWithIncome} error={errors.employmentTime} parts={timeParts("employmentYears", "employmentMonths", "employmentTime")} />
                  )}

                  {question.id === "income" && <MoneyInput label={f.income} help={f.incomeHelp} name="income" value={answers.income ?? ""} onChange={(v) => set({ income: v })} error={errors.income} />}

                  {question.id === "consent" && (
                    <>
                      <div className="space-y-4 rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5">
                        <label className="flex cursor-pointer gap-3">
                          <input
                            type="checkbox"
                            checked={Boolean(answers.consent)}
                            onChange={(e) => (setAnswers((a) => ({ ...a, consent: e.target.checked })), setErrors((er) => ({ ...er, consent: undefined })))}
                            aria-invalid={Boolean(errors.consent) || undefined}
                            aria-describedby={errors.consent ? "consent-err" : undefined}
                            className="mt-0.5 size-5 shrink-0 accent-brand-600"
                          />
                          <span className="text-[14px] leading-relaxed text-body">
                            {fmt(t.consent, { company: site.legalName, dealer: site.dealer.name, email: site.privacyEmail })}{" "}
                            <Link href={ROUTES[locale].privacy} target="_blank" className="font-semibold text-brand-700 underline underline-offset-2">
                              {t.privacyLink}
                            </Link>
                          </span>
                        </label>
                        {errors.consent && (
                          <p id="consent-err" className="pl-8 text-[14px] font-medium text-red-600">
                            {errors.consent}
                          </p>
                        )}
                        <label className="flex cursor-pointer gap-3">
                          <input
                            type="checkbox"
                            checked={Boolean(answers.marketingConsent)}
                            onChange={(e) => setAnswers((a) => ({ ...a, marketingConsent: e.target.checked }))}
                            className="mt-0.5 size-5 shrink-0 accent-brand-600"
                          />
                          <span className="text-[14px] leading-relaxed text-body">
                            {t.marketing} <span className="text-muted">({t.optional})</span>
                          </span>
                        </label>
                      </div>
                      {/* Honeypot: hidden from people, bots fill it in */}
                      <input type="text" name="company" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" aria-hidden />
                    </>
                  )}
                </div>

                {/* Typed answers need a button. A tapped choice moves on by itself, so its
                    button only shows once there's an answer to keep (after Back, or a pre-fill). */}
                {(!usesTiles || answers[question.id as FieldName] || errors[question.id as ErrorKey]) && (
                  <div className="mt-8 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:gap-4">
                    <button type="submit" disabled={submitting} className={buttonClass("primary", "lg", "w-full sm:w-auto sm:min-w-48")}>
                      {isLast ? (submitting ? t.submitting : t.submit) : t.continue}
                      {!submitting && <ArrowRight className="size-4" aria-hidden />}
                    </button>
                    {!isLast && <p className="hidden text-[13px] text-muted sm:block">{t.pressEnter}</p>}
                  </div>
                )}
              </div>
            </form>
          </div>

          <Reassurance />
        </main>
      )}
    </div>
  );
}

/** The short trust line under every question. */
function Reassurance() {
  const t = useDict().apply.trust;
  return (
    <div className="mt-6 space-y-4 text-center">
      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        {t.items.map((item) => (
          <li key={item} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink/80">
            <CheckCircle2 className="size-4 text-success-600" aria-hidden /> {item}
          </li>
        ))}
      </ul>
      <p className="mx-auto flex max-w-md items-start justify-center gap-2 text-[13px] leading-relaxed text-muted">
        <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {t.secure}
      </p>
      <p className="flex items-center justify-center gap-2 text-[13px] text-muted">
        <Mail className="size-3.5" aria-hidden />
        <a href={`mailto:${site.email}`} className="hover:text-ink">
          {fmt(t.help, { email: site.email })}
        </a>
      </p>
    </div>
  );
}

function Done({ answers }: { answers: Answers }) {
  const locale = useLocale();
  const dict = useDict();
  const r = dict.apply.result;
  const video = THANK_YOU_VIDEO[locale];
  return (
    <div className="px-5 py-8 sm:px-10 sm:py-12">
      <span className="grid size-14 place-items-center rounded-full bg-success-50 text-success-600">
        <Check className="size-7" strokeWidth={3} aria-hidden />
      </span>
      <p className="mt-5 text-[14px] font-bold tracking-[0.06em] text-success-700 uppercase">{r.received}</p>
      <h1 className="mt-1 text-[1.75rem] leading-tight font-bold sm:text-4xl">{fmt(r.done, { name: answers.firstName ?? "" })}</h1>

      <div className={video ? "mt-7 grid gap-8 md:grid-cols-[17rem_minmax(0,1fr)] md:items-start" : ""}>
        {video && <ThankYouVideo files={video} />}
        <div>
          <h2 className={`${video ? "" : "mt-9 "}text-lg font-bold`}>{r.nextTitle}</h2>
          <ol className="mt-4 space-y-4">
            {r.steps.map(([lead, rest], i) => (
              <li key={lead} className="flex gap-3.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-600 font-display text-[13px] font-bold text-white">{i + 1}</span>
                <p className="text-[15.5px] leading-relaxed text-body">
                  <strong className="text-ink">{lead}</strong> {fmt(rest, { phone: answers.phone ?? "" })}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        {sitePhone && (
          <a href={`tel:${sitePhone.replace(/[^\d+]/g, "")}`} className={buttonClass("primary", "lg")}>
            <Phone className="size-4" aria-hidden /> {r.call}
          </a>
        )}
        <Link href={ROUTES[locale].home} className={buttonClass("secondary", "lg")}>
          {r.home}
        </Link>
      </div>
    </div>
  );
}
