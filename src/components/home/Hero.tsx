"use client";

import * as m from "motion/react-m";
import { ArrowRight, BadgeCheck, Car, Clock, IdCard, ShieldCheck, Star, Truck, Bus, CarFront } from "lucide-react";
import Link from "next/link";
import { site } from "@/config/site";
import { HTML_LANG, ROUTES, fmt, type Locale } from "@/i18n/config";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { REPRESENTATIVE, cad, percent } from "@/lib/finance";
import { track } from "@/lib/tracking";
import { ButtonLink } from "../ui/Button";

const VEHICLES = [
  { id: "car", Icon: Car },
  { id: "suv", Icon: CarFront },
  { id: "truck", Icon: Truck },
  { id: "van", Icon: Bus },
] as const;

const ease = [0.16, 1, 0.3, 1] as const;

// On phones the two hero buttons share one row, so each takes half and its text scales with the screen.
const PHONE_BUTTON = "whitespace-nowrap max-sm:min-w-0 max-sm:flex-1 max-sm:gap-1.5 max-sm:px-2 max-sm:text-[clamp(13px,3.6vw,15px)]";

/** Five stars filled to the rating (4.8 fills the last star 80%). Sized in em, so they scale with the pill. */
function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-[0.12em]" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.min(Math.max(rating - i, 0), 1);
        return (
          <span key={i} className="relative inline-block size-[1.1em]">
            <Star className="absolute inset-0 size-full fill-[#f2c48a]/40 text-transparent" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="size-[1.1em] max-w-none fill-[#f0a531] text-[#f0a531]" strokeWidth={0} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Review score and customers helped, from src/config/site.ts. One line at every width:
 * on phones the text scales with the screen (everything inside is sized in em).
 */
function RatingPill({ locale }: { locale: Locale }) {
  const h = useDict().hero;
  const num = (n: number, digits = 0) => new Intl.NumberFormat(HTML_LANG[locale], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const rating = num(site.reviews.rating, 1);
  const count = num(site.reviews.count);
  return (
    <div
      role="group"
      aria-label={fmt(h.ratingLabel, { rating, count })}
      className="inline-flex max-w-full items-center gap-[0.75em] rounded-full bg-white px-[1.1em] py-[0.75em] text-[clamp(10px,2.75vw,15px)] whitespace-nowrap shadow-[0_10px_30px_-14px_rgb(11_27_51/0.22)] ring-1 ring-line sm:gap-5 sm:px-7 sm:py-3.5 sm:text-[17px]"
    >
      <span className="inline-flex items-center gap-[0.5em]">
        <Stars rating={site.reviews.rating} />
        <span className="font-display text-[1.07em] font-bold text-ink">{rating}</span>
        <span className="text-muted">({fmt(h.reviews, { count })})</span>
      </span>
      <span className="h-[1.5em] w-px shrink-0 bg-line" aria-hidden />
      <span className="inline-flex items-baseline gap-[0.35em]">
        <span className="font-display text-[1.07em] font-bold text-ink">{num(site.customersHelped)}+</span>
        <span className="text-muted">{h.customersHelped}</span>
      </span>
    </div>
  );
}

export function Hero() {
  const locale = useLocale();
  const t = useDict();
  const h = t.hero;
  const applyHref = ROUTES[locale].apply;
  return (
    <section className="hero-wash relative overflow-hidden pt-28 sm:pt-36" aria-labelledby="hero-title">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-6xl px-5 text-center sm:px-8">
        <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 py-1.5 pr-4 pl-1.5 text-[13px] font-semibold whitespace-nowrap text-ink shadow-sm ring-1 ring-line backdrop-blur sm:text-sm">
            <span className="inline-flex items-center gap-1 rounded-full bg-success-50 px-2 py-0.5 text-success-700">
              <ShieldCheck className="size-3.5" aria-hidden /> {h.badgeTag}
            </span>
            <span className="sm:hidden">{h.badgeShort}</span>
            <span className="hidden sm:inline">{h.badge}</span>
          </span>
        </m.div>

        <m.h1
          id="hero-title"
          className="mx-auto mt-6 max-w-4xl text-[2.6rem] leading-[1.04] font-extrabold sm:text-6xl lg:text-[4.5rem]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.05 }}
        >
          {h.titleA} <span className="text-gradient">{h.titleB}</span>
        </m.h1>

        <m.p
          className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed sm:mt-6 sm:text-xl sm:leading-relaxed"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.1 }}
        >
          {h.body}
        </m.p>

        <m.div
          className="mt-8 flex items-center justify-center gap-2.5 sm:gap-3"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.15 }}
        >
          <ButtonLink href={applyHref} onClick={() => track("cta_click", { location: "hero", locale })} className={PHONE_BUTTON}>
            {h.ctaPrimary} <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
          <ButtonLink href={`#${t.anchors.calculator}`} variant="secondary" className={PHONE_BUTTON}>
            {h.ctaSecondary}
          </ButtonLink>
        </m.div>

        <m.ul
          className="mx-auto mt-7 flex max-w-xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-semibold text-ink/75"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.25 }}
        >
          <li className="inline-flex items-center gap-1.5"><Clock className="size-4 text-brand-500" aria-hidden /> {h.pillTime}</li>
          <li className="inline-flex items-center gap-1.5"><IdCard className="size-4 text-brand-500" aria-hidden /> {h.pillSin}</li>
          <li className="inline-flex items-center gap-1.5"><BadgeCheck className="size-4 text-brand-500" aria-hidden /> {h.pillObligation}</li>
        </m.ul>

        <m.div className="mt-7 flex justify-center" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.3 }}>
          <RatingPill locale={locale} />
        </m.div>
      </div>

      {/* Product stage: the real first question of the application, plus example cards */}
      <div className="relative mx-auto mt-12 max-w-6xl px-4 pb-16 sm:mt-16 sm:px-8 sm:pb-24">
        <div className="relative mx-auto max-w-5xl">
          <div className="absolute inset-x-6 top-10 bottom-0 rounded-[2rem] bg-gradient-to-b from-brand-100/80 to-brand-50/40 ring-1 ring-brand-100 sm:inset-x-0" aria-hidden />

          <div className="relative grid items-start gap-4 px-3 pt-4 sm:px-6 sm:pt-10 lg:grid-cols-[1fr_1.35fr_1fr] lg:gap-6 lg:px-8">
            {/* Estimate card */}
            <m.div
              className="order-2 hidden lg:order-1 lg:mt-16 lg:block"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.35 }}
            >
              <div className="animate-float-slow rounded-[var(--radius-card)] bg-white p-5 text-left shadow-[var(--shadow-float)] ring-1 ring-line/70">
                <p className="text-[13px] font-semibold text-muted">{h.exampleLabel}</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <p className="font-display text-3xl font-extrabold tracking-tight text-ink">{cad(REPRESENTATIVE.payment, 0, locale)}</p>
                  <p className="text-sm font-semibold text-body">{t.money.biweekly}</p>
                </div>
                <p className="mt-1 font-display text-lg font-bold text-ink">{locale === "fr" ? `${t.money.apr} ${percent(REPRESENTATIVE.apr, locale)} %` : `${REPRESENTATIVE.apr}% ${t.money.apr}`}</p>
                <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[13px]">
                  <div className="flex justify-between"><dt>{h.amountFinanced}</dt><dd className="font-semibold text-ink">{cad(REPRESENTATIVE.principal, 0, locale)}</dd></div>
                  <div className="flex justify-between"><dt>{h.term}</dt><dd className="font-semibold text-ink">{REPRESENTATIVE.months} {t.money.months}</dd></div>
                  <div className="flex justify-between"><dt>{h.costOfBorrowing}</dt><dd className="font-semibold text-ink">{cad(REPRESENTATIVE.costOfBorrowing, 0, locale)}</dd></div>
                </dl>
                <p className="mt-3 text-[11px] leading-snug text-muted">{h.illustration}</p>
              </div>
            </m.div>

            {/* Application card */}
            <m.div
              className="order-1 lg:order-2"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.25 }}
            >
              <div className="rounded-[1.5rem] bg-white p-5 text-left shadow-[var(--shadow-float)] ring-1 ring-line/70 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-brand-600 text-white">
                      <CarFront className="size-5" aria-hidden />
                    </span>
                    <div>
                      <p className="font-display text-[15px] font-bold text-ink">{h.appTitle}</p>
                      <p className="text-[13px] text-muted">{h.appStep}</p>
                    </div>
                  </div>
                  <span className="hidden rounded-full bg-success-50 px-2.5 py-1 text-xs font-semibold text-success-700 sm:inline-flex">{h.secure}</span>
                </div>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-brand-50">
                  <div className="h-full w-[8%] rounded-full bg-brand-600" />
                </div>
                <p className="mt-6 font-display text-xl font-bold text-ink sm:text-2xl">{h.question}</p>
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                  {VEHICLES.map(({ id, Icon }) => (
                    <Link
                      key={id}
                      href={`${applyHref}?vehicle=${id}`}
                      onClick={() => track("hero_vehicle_pick", { vehicle: id, locale })}
                      className="group flex min-h-16 items-center gap-3 rounded-xl bg-surface px-4 py-3 font-semibold text-ink ring-1 ring-line transition-[background-color,box-shadow,transform] duration-200 hover:bg-brand-50 hover:ring-brand-300 active:scale-[0.98]"
                    >
                      <Icon className="size-5 shrink-0 text-brand-600 transition-transform duration-200 group-hover:scale-110" aria-hidden />
                      <span className="text-[15px] leading-tight">{t.apply.options.vehicle[id]}</span>
                    </Link>
                  ))}
                </div>
                <p className="mt-4 flex items-center gap-1.5 text-[13px] text-muted">
                  <ShieldCheck className="size-4 text-success-600" aria-hidden /> {h.secureNote}
                </p>
              </div>
            </m.div>

            {/* Status card */}
            <m.div
              className="order-3 hidden lg:mt-24 lg:block"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.45 }}
            >
              <div className="animate-float rounded-[var(--radius-card)] bg-white p-5 text-left shadow-[var(--shadow-float)] ring-1 ring-line/70">
                <p className="text-[13px] font-semibold text-muted">{h.nextTitle}</p>
                <ol className="mt-4 space-y-3.5 text-[14px]">
                  {h.nextSteps.map((label, i) => [label, i < 2] as const).map(([label, done], i) => (
                    <li key={label} className="flex items-center gap-3">
                      <span
                        className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                          done ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-600 ring-1 ring-brand-200"
                        }`}
                      >
                        {done ? "✓" : i + 1}
                      </span>
                      <span className={done ? "font-semibold text-ink" : "text-body"}>{label}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </m.div>
          </div>
        </div>
      </div>
    </section>
  );
}
