import { site } from "@/config/site";
import { ROUTES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Faq } from "../home/Faq";
import { FinalCta } from "../home/FinalCta";
import { PrimeHero } from "../prime/PrimeHero";
import { PrimeContrast, PrimeHabits, PrimePlan, PrimePromise } from "../prime/PrimeSections";
import { StartingPoint } from "../prime/StartingPoint";

const PLAN_ID = { en: "the-plan", fr: "le-plan" } as const;

/** Back to Prime: financing that helps you rebuild your credit toward a prime score. */
export function PrimePage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).prime;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
    url: `${site.url}${ROUTES[locale].prime}`,
    mainEntity: t.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <PrimeHero locale={locale} planId={PLAN_ID[locale]} />
      <PrimeContrast locale={locale} />
      <PrimePlan locale={locale} id={PLAN_ID[locale]} />
      <StartingPoint />
      <PrimeHabits locale={locale} />
      <PrimePromise locale={locale} />
      <Faq data={t.faq} sectionId="prime-questions" />
      <FinalCta locale={locale} />
      <section className="bg-surface px-5 pb-16 sm:px-8" aria-label={t.hero.eyebrow}>
        <p className="mx-auto max-w-4xl text-center text-[13px] leading-relaxed text-muted">{t.disclosure}</p>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
