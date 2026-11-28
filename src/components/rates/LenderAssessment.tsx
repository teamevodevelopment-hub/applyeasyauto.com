import { LENDERS } from "@/config/lenders";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ROUTES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { ButtonLink } from "../ui/Button";
import { SectionHeading } from "../ui/SectionHeading";

export function LenderAssessment({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.rates.assess;
  const count = LENDERS.length;
  return (
    <section className="bg-surface py-20 sm:py-28" aria-labelledby="assess-title">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div>
          <SectionHeading id="assess-title" align="left" eyebrow={t.eyebrow} title={t.title} body={t.body} />
          <ul className="mt-8 space-y-3">
            {t.items.map((item, i) => (
              <li key={item}>
                <Reveal delay={i * 0.04} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-line sm:p-5">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success-600" aria-hidden />
                  <p className="text-[15px] leading-relaxed text-ink">{item}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <Reveal className="navy-glow relative overflow-hidden rounded-[1.75rem] p-7 sm:p-9 lg:sticky lg:top-28">
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" aria-hidden />
          <div className="relative">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="font-display text-5xl font-extrabold text-white">1</p>
                <p className="text-[13px] font-semibold text-white/60">{t.oneApp}</p>
              </div>
              <ArrowRight className="size-6 shrink-0 text-brand-300" aria-hidden />
              <div>
                <p className="font-display text-5xl font-extrabold text-white">{count}</p>
                <p className="text-[13px] font-semibold text-white/60">{t.manyLenders}</p>
              </div>
            </div>
            <h3 className="mt-8 text-2xl font-bold !text-white">{t.networkTitle}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-white/70">{t.networkBody}</p>
            <ButtonLink href={ROUTES[locale].apply} variant="light" className="mt-7 w-full sm:w-auto">
              {t.cta} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
