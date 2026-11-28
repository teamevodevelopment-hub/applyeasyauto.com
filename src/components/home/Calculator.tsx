"use client";

import { ArrowRight, Info } from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ROUTES, fmt } from "@/i18n/config";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { CREDIT_TIERS, TERMS, cad, loanSummary, payment, percent, tierById, type Frequency } from "@/lib/finance";
import { track } from "@/lib/tracking";
import { Reveal } from "../motion/Reveal";
import { buttonClass } from "../ui/Button";
import { SectionHeading } from "../ui/SectionHeading";
import { AnimatedNumber } from "./AnimatedNumber";

const TIERS = CREDIT_TIERS.filter((t) => t.id !== "unsure");

function Slider({
  locale,
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  locale: "en" | "fr";
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[15px] font-semibold text-ink">
          {label}
        </label>
        <span className="font-display text-lg font-bold text-ink tabular-nums">{cad(value, 0, locale)}</span>
      </div>
      <input
        id={id}
        type="range"
        className="range mt-2"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--fill" as string]: `${fill}%` }}
      />
      <div className="flex justify-between text-xs font-medium text-muted">
        <span>{cad(min, 0, locale)}</span>
        <span>{cad(max, 0, locale)}</span>
      </div>
    </div>
  );
}

function Chips<T extends string | number>({
  label,
  options,
  value,
  onChange,
  render,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  render: (v: T) => React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-[15px] font-semibold text-ink">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o === value;
          return (
            <button
              key={String(o)}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o)}
              className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition-[background-color,color,box-shadow] duration-200 ${
                active ? "bg-brand-600 text-white shadow-[var(--shadow-button)]" : "bg-white text-ink ring-1 ring-line hover:ring-brand-300"
              }`}
            >
              {render(o)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Calculator() {
  const locale = useLocale();
  const dict = useDict();
  const t = dict.calc;
  const [price, setPrice] = useState(25000);
  const [down, setDown] = useState(0);
  const [trade, setTrade] = useState(0);
  const [term, setTerm] = useState<(typeof TERMS)[number]>(84);
  const [tierId, setTierId] = useState("fair");
  const [freq, setFreq] = useState<Frequency>("biweekly");

  const tier = tierById(tierId);
  const principal = Math.max(0, price - down - trade);
  const summary = useMemo(() => loanSummary(principal, tier.apr, term, freq), [principal, tier.apr, term, freq]);
  const monthly = useMemo(() => payment(principal, tier.apr, term, "monthly"), [principal, tier.apr, term]);

  const applyHref = `${ROUTES[locale].apply}?budget=${Math.round(monthly)}&credit=${tier.id}`;
  const aprText = locale === "fr" ? `${dict.money.apr} ${percent(tier.apr, locale)} %` : `${tier.apr}% ${dict.money.apr}`;

  return (
    <section id={dict.anchors.calculator} className="hero-wash relative overflow-hidden py-20 sm:py-28" aria-labelledby="calc-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="calc-title"
          eyebrow={t.eyebrow}
          title={t.title}
          body={t.body}
        />

        <Reveal className="mt-12 sm:mt-16">
          <div className="grid overflow-hidden rounded-[1.75rem] bg-white shadow-[var(--shadow-float)] ring-1 ring-line lg:grid-cols-[1.25fr_1fr]">
            <div className="space-y-7 p-6 sm:p-9">
              <Slider locale={locale} label={t.price} value={price} min={5000} max={80000} step={500} onChange={setPrice} />
              <div className="grid gap-7 sm:grid-cols-2">
                <Slider locale={locale} label={t.down} value={down} min={0} max={20000} step={250} onChange={setDown} />
                <Slider locale={locale} label={t.trade} value={trade} min={0} max={30000} step={250} onChange={setTrade} />
              </div>
              <Chips label={t.term} options={TERMS} value={term} onChange={setTerm} render={(n) => `${n} ${dict.money.mo}`} />
              <Chips
                label={t.credit}
                options={TIERS.map((t) => t.id)}
                value={tierId}
                onChange={setTierId}
                render={(id) => (id === "proposal" ? dict.credit.proposalShort : dict.credit[id as keyof typeof dict.credit] as string)}
              />
            </div>

            <div className="flex flex-col bg-navy-950 p-6 text-white sm:p-9">
              <div className="inline-flex w-fit rounded-xl bg-white/10 p-1" role="group" aria-label={t.frequency}>
                {(["biweekly", "monthly"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={freq === f}
                    onClick={() => setFreq(f)}
                    className={`min-h-10 rounded-lg px-4 text-sm font-semibold transition-colors ${freq === f ? "bg-white text-navy-950" : "text-white/70 hover:text-white"}`}
                  >
                    {f === "biweekly" ? t.biweekly : t.monthly}
                  </button>
                ))}
              </div>

              <p className="mt-8 text-sm font-semibold text-white/60">{fmt(t.estimated, { freq: freq === "biweekly" ? dict.money.biweekly : dict.money.monthly })}</p>
              <p className="mt-1 font-display text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
                <AnimatedNumber value={summary.payment} format={(v) => cad(v, 0, locale)} />
                <span className="sr-only">{cad(summary.payment, 0, locale)}</span>
              </p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums">
                {aprText} <span className="text-base font-semibold text-white/60">{t.exampleRate}</span>
              </p>

              <dl className="mt-8 space-y-3 border-t border-white/10 pt-6 text-[15px]">
                <div className="flex justify-between gap-4"><dt className="text-white/60">{t.financed}</dt><dd className="font-semibold tabular-nums">{cad(principal, 0, locale)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-white/60">{t.payments}</dt><dd className="font-semibold tabular-nums">{summary.payments}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-white/60">{t.cost}</dt><dd className="font-semibold tabular-nums">{cad(summary.costOfBorrowing, 0, locale)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-white/60">{t.total}</dt><dd className="font-semibold tabular-nums">{cad(summary.total, 0, locale)}</dd></div>
              </dl>

              <Link
                href={applyHref}
                onClick={() => track("cta_click", { location: "calculator", credit: tier.id, monthly: Math.round(monthly), locale })}
                className={buttonClass("light", "lg", "mt-8 w-full")}
              >
                {t.cta} <ArrowRight className="size-4" aria-hidden />
              </Link>
              <p className="mt-4 flex gap-2 text-[12px] leading-snug text-white/50">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                {t.disclaimer}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
