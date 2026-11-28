import { ArrowRight, BadgeCheck, Check, CircleDollarSign, ShieldCheck } from "lucide-react";
import { ROUTES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { ButtonLink } from "../ui/Button";

const PILL_ICONS = [ShieldCheck, CircleDollarSign, BadgeCheck];

/**
 * Score gauge: 300 on the left, 900 on the right, prime (about 660+) in green.
 * Centre (130,130), radius 104. The prime arc starts at 60% of the scale (660).
 * The needle swings from "where you start" (~470) into the prime zone (~705).
 */
function Gauge() {
  return (
    <svg viewBox="0 0 260 146" className="w-full" aria-hidden>
      <path d="M 26 130 A 104 104 0 0 1 234 130" fill="none" stroke="var(--color-brand-100)" strokeWidth="18" strokeLinecap="round" />
      <path d="M 162.14 31.09 A 104 104 0 0 1 234 130" fill="none" stroke="var(--color-success-600)" strokeWidth="18" strokeLinecap="round" />
      {/* where you start */}
      <circle cx="63.15" cy="50.33" r="6" fill="#fff" stroke="var(--color-muted)" strokeWidth="3" />
      <g className="prime-needle">
        <line x1="130" y1="130" x2="130" y2="46" stroke="var(--color-navy-900)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="130" cy="46" r="8" fill="var(--color-success-600)" stroke="#fff" strokeWidth="3" />
      </g>
      <circle cx="130" cy="130" r="11" fill="var(--color-navy-900)" />
      <circle cx="130" cy="130" r="4" fill="#fff" />
    </svg>
  );
}

export function PrimeHero({ locale, planId }: { locale: Locale; planId: string }) {
  const t = getDictionary(locale).prime.hero;
  const c = t.card;
  return (
    <section className="hero-wash relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24" aria-labelledby="prime-title">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div>
          <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
          <h1 id="prime-title" className="mt-4 text-[2.5rem] leading-[1.05] font-extrabold sm:text-6xl lg:text-[4rem]">
            {t.titleA} <span className="text-gradient">{t.titleB}</span>
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed sm:text-xl sm:leading-relaxed">{t.body}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap [&>a]:whitespace-nowrap">
            <ButtonLink href={ROUTES[locale].apply}>
              {t.ctaPrimary} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href={`#${planId}`} variant="secondary">
              {t.ctaSecondary}
            </ButtonLink>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink/75">
            {t.pills.map((p, i) => {
              const Icon = PILL_ICONS[i];
              return (
                <li key={p} className="inline-flex items-center gap-1.5">
                  <Icon className="size-4 text-brand-500" aria-hidden /> {p}
                </li>
              );
            })}
          </ul>
        </div>

        {/* The comeback card: a score gauge swinging into prime, and the steps that get it there */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-b from-brand-100/80 to-brand-50/30 ring-1 ring-brand-100 sm:-inset-6" aria-hidden />
          <figure className="relative overflow-hidden rounded-[1.75rem] bg-white shadow-[var(--shadow-float)] ring-1 ring-line">
            <div className="px-6 pt-6 sm:px-8 sm:pt-7">
              <p className="text-sm font-semibold text-muted">{c.label}</p>
              <div className="mx-auto mt-3 max-w-[18rem]">
                <Gauge />
                <div className="-mt-1 flex justify-between px-1 text-xs font-semibold text-muted tabular-nums">
                  <span>{c.scaleMin}</span>
                  <span>{c.scaleMax}</span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] font-semibold text-ink">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-white ring-[3px] ring-muted" aria-hidden /> {c.start}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-success-600" aria-hidden /> {c.prime} · {c.primeRange}
                </span>
              </div>
            </div>
            <div className="mt-6 border-t border-line bg-surface px-6 py-6 sm:px-8">
              <p className="font-display text-[15px] font-bold text-ink">{c.stepsTitle}</p>
              <ol className="mt-4 space-y-0">
                {c.steps.map((s, i) => {
                  const last = i === c.steps.length - 1;
                  return (
                    <li key={s} className="relative flex gap-3 pb-4 last:pb-0">
                      {!last && <span className="absolute top-8 bottom-0 left-[15px] w-0.5 bg-brand-100" aria-hidden />}
                      <span
                        className={`relative grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold ${
                          last ? "bg-success-600 text-white" : "bg-white text-brand-600 ring-1 ring-brand-200"
                        }`}
                      >
                        {last ? <Check className="size-4" strokeWidth={3} aria-hidden /> : i + 1}
                      </span>
                      <span className="pt-1 text-[14px] leading-snug font-semibold text-ink">{s}</span>
                    </li>
                  );
                })}
              </ol>
              <figcaption className="mt-5 text-[12px] leading-relaxed text-muted">{c.note}</figcaption>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
