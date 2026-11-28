"use client";

import { ArrowRight, Check } from "lucide-react";
import { useId, useState } from "react";
import { ROUTES } from "@/i18n/config";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { track } from "@/lib/tracking";
import { Reveal } from "../motion/Reveal";
import { ButtonLink } from "../ui/Button";

const MIN = 300;
const SPAN = 600; // 300 to 900
const PRIME = 660;
const pct = (score: number) => ((score - MIN) / SPAN) * 100;

/** Pick a score range and see what the plan focuses on, against the 300–900 scale. */
export function StartingPoint() {
  const t = useDict().prime.start;
  const locale = useLocale();
  const [selected, setSelected] = useState(t.options[0].id);
  const panelId = useId();
  const option = t.options.find((o) => o.id === selected) ?? t.options[0];
  const known = option.to > 0;

  return (
    <section className="bg-white py-20 sm:py-28" aria-labelledby="start-title">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <Reveal className="lg:pt-6">
          <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
          <h2 id="start-title" className="mt-3 text-[2rem] leading-[1.1] font-extrabold sm:text-5xl sm:leading-[1.08]">
            {t.title}
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed">{t.body}</p>
        </Reveal>

        <Reveal delay={0.08} className="rounded-[1.75rem] bg-white p-5 shadow-[var(--shadow-float)] ring-1 ring-line sm:p-8">
          <div role="group" aria-label={t.eyebrow} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {t.options.map((o) => {
              const on = o.id === selected;
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={on}
                  aria-controls={panelId}
                  onClick={() => {
                    setSelected(o.id);
                    track("prime_starting_point", { range: o.id, locale });
                  }}
                  className={`h-12 rounded-xl px-3 font-display text-[15px] font-bold whitespace-nowrap transition-colors ${
                    on ? "bg-brand-600 text-white shadow-[var(--shadow-button)]" : "bg-surface text-ink ring-1 ring-line hover:ring-brand-300"
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>

          <div id={panelId} aria-live="polite" className="mt-7">
            {/* The 300–900 scale with the prime zone and the chosen range */}
            <div className="relative h-3 rounded-full bg-brand-50 ring-1 ring-line" aria-hidden>
              <span className="absolute inset-y-0 right-0 rounded-r-full bg-success-600/25" style={{ left: `${pct(PRIME)}%` }} />
              {known && (
                <span
                  className="absolute -inset-y-1 rounded-full bg-brand-600 transition-[left,width] duration-500 ease-out motion-reduce:transition-none"
                  style={{ left: `${pct(option.from)}%`, width: `${pct(option.to + 1) - pct(option.from)}%` }}
                />
              )}
              <span className="absolute -top-2 -bottom-2 w-0.5 bg-success-700" style={{ left: `${pct(PRIME)}%` }} />
            </div>
            <div className="relative mt-2 h-5 text-xs font-semibold text-muted tabular-nums">
              <span className="absolute left-0">300</span>
              <span className="absolute -translate-x-1/2 text-success-700" style={{ left: `${pct(PRIME)}%` }}>
                660
              </span>
              <span className="absolute right-0">900</span>
            </div>
            <p className="mt-1 text-[13px] font-semibold text-success-700">{t.primeLine}</p>

            <h3 className="mt-7 text-2xl font-extrabold">{option.title}</h3>
            <p className="mt-4 text-sm font-bold text-muted">{t.focusTitle}</p>
            <ul className="mt-3 space-y-3">
              {option.focus.map((f) => (
                <li key={f} className="flex gap-3 text-[16px] leading-relaxed text-ink">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <ButtonLink href={ROUTES[locale].apply} className="mt-8 w-full sm:w-auto">
              {t.cta} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
