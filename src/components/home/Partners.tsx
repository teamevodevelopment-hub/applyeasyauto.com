import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PARTNERS, PARTNER_STATS } from "@/config/partners";
import { ROUTES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";

/** Partner logos and headline numbers, right under the hero. */
export function Partners({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).partners;
  return (
    <section className="border-b border-line bg-white py-14 sm:py-20" aria-labelledby="partners-title">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16">
        <Reveal>
          <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
          <h2 id="partners-title" className="mt-3 text-[1.9rem] leading-[1.1] font-extrabold sm:text-4xl">{t.title}</h2>
          <dl className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
              <dt className="sr-only">{t.cars}</dt>
              <dd className="font-display text-4xl font-extrabold tracking-tight text-gradient sm:text-5xl">{PARTNER_STATS.cars}</dd>
              <dd className="mt-1.5 text-[14px] leading-snug font-semibold text-ink/75">{t.cars}</dd>
            </div>
            <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
              <dt className="sr-only">{t.lenders}</dt>
              <dd className="font-display text-4xl font-extrabold tracking-tight text-gradient sm:text-5xl">{PARTNER_STATS.lenders}</dd>
              <dd className="mt-1.5 text-[14px] leading-snug font-semibold text-ink/75">{t.lenders}</dd>
              <dd className="mt-3">
                <Link href={`${ROUTES[locale].rates}#lenders`} className="inline-flex items-center gap-1 text-[14px] font-bold text-brand-600 hover:text-brand-800">
                  {t.lendersLink} <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={0.08}>
          <ul className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {PARTNERS.map((p) => (
              <li
                key={p.id}
                className="flex h-20 basis-[calc(50%-0.375rem)] items-center justify-center rounded-2xl bg-white px-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:h-24 sm:basis-[calc(33.333%-0.667rem)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- small static logos */}
                <img
                  src={p.logo}
                  alt={p.name}
                  width={p.width}
                  height={p.height}
                  loading="lazy"
                  decoding="async"
                  className="h-[calc(var(--h)*0.8)] w-auto max-w-full object-contain sm:h-[var(--h)]"
                  style={{ ["--h" as string]: `${p.display}px` }}
                />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
