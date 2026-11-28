"use client";

import { ArrowRight, Info } from "lucide-react";
import { useMemo, useState } from "react";
import { ROUTES, fmt } from "@/i18n/config";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { RATE_FLOOR, TERMS, cad, loanSummary, percent, type Frequency } from "@/lib/finance";
import { track } from "@/lib/tracking";
import { Reveal } from "../motion/Reveal";
import { ButtonLink } from "../ui/Button";
import { Chips, Slider } from "../ui/Controls";
import { SectionHeading } from "../ui/SectionHeading";

const MAX_RATE = 29.99; // stays well under the 35% APR legal cap
const SHORT = 60;
const LONG = 84;

/** Live comparison: one amount and rate, every term side by side. */
export function RateExplorer() {
  const locale = useLocale();
  const dict = useDict();
  const t = dict.rates.explorer;
  const [amount, setAmount] = useState(25000);
  const [apr, setApr] = useState(9.99);
  const [freq, setFreq] = useState<Frequency>("biweekly");

  const money = (v: number, d = 0) => cad(v, d, locale);
  const pct = (v: number) => (locale === "fr" ? `${percent(v, locale)} %` : `${percent(v, locale)}%`);

  const rows = useMemo(() => TERMS.map((months) => ({ months, ...loanSummary(amount, apr, months, freq) })), [amount, apr, freq]);
  const maxCost = Math.max(...rows.map((r) => r.costOfBorrowing), 1);
  const short = rows.find((r) => r.months === SHORT)!;
  const long = rows.find((r) => r.months === LONG)!;
  const freqWord = freq === "biweekly" ? dict.money.biweekly : dict.money.monthly;

  return (
    <section className="hero-wash relative overflow-hidden py-20 sm:py-28" aria-labelledby="explorer-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="explorer-title" eyebrow={t.eyebrow} title={t.title} body={t.body} />

        <Reveal className="mt-12 sm:mt-16">
          <div className="grid overflow-hidden rounded-[1.75rem] bg-white shadow-[var(--shadow-float)] ring-1 ring-line lg:grid-cols-[1fr_1.35fr]">
            <div className="space-y-7 border-b border-line p-6 sm:p-9 lg:border-r lg:border-b-0">
              <Slider label={t.amount} format={(v) => money(v)} value={amount} min={5000} max={80000} step={500} onChange={setAmount} />
              <Slider
                label={t.rate}
                format={pct}
                value={apr}
                min={RATE_FLOOR}
                max={MAX_RATE}
                step={0.5}
                onChange={(v) => setApr(Math.round(v * 100) / 100)}
              />
              <p className="-mt-3 flex gap-2 text-[13px] leading-snug text-muted">
                <Info className="mt-px size-4 shrink-0" aria-hidden />
                {fmt(t.rateHint, { rate: percent(RATE_FLOOR, locale) })}
              </p>
              <Chips
                label={t.frequency}
                options={["biweekly", "monthly"] as const}
                value={freq}
                onChange={setFreq}
                render={(f) => (f === "biweekly" ? dict.calc.biweekly : dict.calc.monthly)}
              />
              <ButtonLink
                href={ROUTES[locale].apply}
                className="w-full"
                onClick={() => track("cta_click", { location: "rates_explorer", locale, apr, amount })}
              >
                {t.cta} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </div>

            <div className="p-6 sm:p-9">
              <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3 text-[13px] font-semibold text-muted">
                <span>{t.term}</span>
                <span>
                  {t.payment} ({freqWord})
                </span>
              </div>
              <ul className="divide-y divide-line" aria-live="polite">
                {rows.map((r) => (
                  <li key={r.months} className="py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="flex flex-wrap items-center gap-2 font-display text-[17px] font-bold text-ink">
                        {fmt(t.months, { n: r.months })}
                        {r.months === TERMS[0] && (
                          <span className="rounded-full bg-success-50 px-2 py-0.5 font-sans text-[11px] font-bold text-success-700">{t.leastCost}</span>
                        )}
                        {r.months === TERMS[TERMS.length - 1] && (
                          <span className="rounded-full bg-brand-50 px-2 py-0.5 font-sans text-[11px] font-bold text-brand-700">{t.lowestPayment}</span>
                        )}
                      </p>
                      <p className="font-display text-xl font-extrabold text-ink tabular-nums">{money(r.payment)}</p>
                    </div>
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-brand-50" aria-hidden>
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-[width] duration-300"
                        style={{ width: `${(r.costOfBorrowing / maxCost) * 100}%` }}
                      />
                    </div>
                    <p className="mt-2 flex flex-wrap justify-between gap-x-4 text-[13px] text-body tabular-nums">
                      <span>
                        {t.cost} <strong className="font-semibold text-ink">{money(r.costOfBorrowing)}</strong>
                      </span>
                      <span>
                        {t.total} <strong className="font-semibold text-ink">{money(r.total)}</strong>
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-2xl bg-brand-50 p-4 text-[14px] leading-relaxed font-semibold text-brand-800">
                {fmt(t.insight, {
                  short: SHORT,
                  long: LONG,
                  diff: money(short.payment - long.payment),
                  extra: money(long.costOfBorrowing - short.costOfBorrowing),
                })}
              </p>
            </div>
          </div>
        </Reveal>
        <p className="mx-auto mt-6 max-w-3xl text-center text-[13px] leading-relaxed text-muted">{t.note}</p>
      </div>
    </section>
  );
}
