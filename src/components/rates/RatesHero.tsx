import { LENDERS } from "@/config/lenders";
import { ArrowRight, BadgeCheck, CalendarRange, CarFront, Check, Landmark, ShieldCheck, TrendingUp } from "lucide-react";
import { ROUTES, fmt, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { RATE_FLOOR, cad, exampleAt, percent } from "@/lib/finance";
import { ButtonLink } from "../ui/Button";

const FACTOR_ICONS = [TrendingUp, CarFront, CalendarRange];

export function RatesHero({ locale, factorsId }: { locale: Locale; factorsId: string }) {
  const dict = getDictionary(locale);
  const t = dict.rates.hero;
  const c = t.card;
  const rate = percent(RATE_FLOOR, locale);
  const ex = exampleAt(RATE_FLOOR);
  const count = LENDERS.length;
  const pillIcons = [ShieldCheck, Landmark, BadgeCheck];

  return (
    <section className="hero-wash relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24" aria-labelledby="rates-title">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div>
          <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
          <h1 id="rates-title" className="mt-4 text-[2.5rem] leading-[1.05] font-extrabold sm:text-6xl lg:text-[4rem]">
            {t.titleA} <span className="text-gradient whitespace-nowrap">{fmt(t.titleB, { rate })}</span>
            <span className="mt-3 block w-fit rounded-full bg-white/80 px-3 py-1 font-sans text-sm font-bold tracking-normal text-ink ring-1 ring-line sm:text-base">
              {t.oac}
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed sm:text-xl sm:leading-relaxed">{t.body}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap [&>a]:whitespace-nowrap">
            <ButtonLink href={ROUTES[locale].apply}>
              {t.ctaPrimary} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href={`#${factorsId}`} variant="secondary">
              {t.ctaSecondary}
            </ButtonLink>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink/75">
            {t.pills.map((p, i) => {
              const Icon = pillIcons[i];
              return (
                <li key={p} className="inline-flex items-center gap-1.5">
                  <Icon className="size-4 text-brand-500" aria-hidden /> {fmt(p, { count })}
                </li>
              );
            })}
          </ul>
          <p className="mt-6 max-w-xl text-[13px] leading-relaxed text-muted">{t.note}</p>
        </div>

        {/* Rate card: the advertised floor, a worked example at that rate, and what moves it */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-b from-brand-100/80 to-brand-50/30 ring-1 ring-brand-100 sm:-inset-6" aria-hidden />
          <div className="relative overflow-hidden rounded-[1.75rem] bg-white shadow-[var(--shadow-float)] ring-1 ring-line">
            <div className="navy-glow relative px-6 pt-6 pb-7 sm:px-8">
              <p className="text-sm font-semibold text-white/70">{c.label}</p>
              <p className="mt-1 flex items-baseline gap-2 text-white">
                <span className="font-display text-6xl font-extrabold tracking-tight tabular-nums sm:text-7xl">
                  {rate}
                  <span className="text-4xl sm:text-5xl">{locale === "fr" ? " %" : "%"}</span>
                </span>
                <span className="font-display text-lg font-bold text-brand-300">{c.apr}</span>
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold text-white ring-1 ring-white/15">
                <Check className="size-3.5" strokeWidth={3} aria-hidden /> {c.oac}
              </p>
            </div>
            <div className="px-6 py-6 sm:px-8">
              <p className="font-display text-[15px] font-bold text-ink">{fmt(c.exampleTitle, { rate })}</p>
              <dl className="mt-3 divide-y divide-line text-[14px]">
                {[
                  [c.financed, cad(ex.principal, 0, locale)],
                  [c.term, `${ex.months} ${dict.money.months}`],
                  [c.payment, cad(ex.payment, 2, locale)],
                  [c.cost, cad(ex.costOfBorrowing, 2, locale)],
                  [c.total, cad(ex.total, 2, locale)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt>{k}</dt>
                    <dd className="font-semibold text-ink tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 rounded-2xl bg-surface p-4 ring-1 ring-line">
                <p className="text-[13px] font-bold text-ink">{c.factorsTitle}</p>
                <ul className="mt-3 space-y-2.5">
                  {c.factors.map((f, i) => {
                    const Icon = FACTOR_ICONS[i];
                    return (
                      <li key={f} className="flex items-center gap-3 text-[14px] font-semibold text-ink">
                        <span className="grid size-8 place-items-center rounded-lg bg-white text-brand-600 ring-1 ring-line">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        {f}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
