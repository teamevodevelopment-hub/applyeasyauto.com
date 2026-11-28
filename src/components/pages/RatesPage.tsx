import { site } from "@/config/site";
import { ROUTES, fmt, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { RATE_FLOOR, exampleAt, percent, representativeVars } from "@/lib/finance";
import { Faq } from "../home/Faq";
import { FinalCta } from "../home/FinalCta";
import { LenderAssessment } from "../rates/LenderAssessment";
import { Lenders } from "../rates/Lenders";
import { LowerYourRate } from "../rates/LowerYourRate";
import { RateExplorer } from "../rates/RateExplorer";
import { RateFactors } from "../rates/RateFactors";
import { RatesHero } from "../rates/RatesHero";

const FACTORS_ID = { en: "what-decides-your-rate", fr: "ce-qui-determine-votre-taux" } as const;

export function RatesPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const r = t.rates;
  const rate = percent(RATE_FLOOR, locale);
  const faq = { ...r.faq, items: r.faq.items.map((f) => ({ q: fmt(f.q, { rate }), a: f.a })) };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
    url: `${site.url}${ROUTES[locale].rates}`,
    mainEntity: faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <RatesHero locale={locale} factorsId={FACTORS_ID[locale]} />
      <RateFactors locale={locale} id={FACTORS_ID[locale]} />
      <RateExplorer />
      <Lenders locale={locale} />
      <LenderAssessment locale={locale} />
      <LowerYourRate locale={locale} />
      <Faq data={faq} sectionId="rate-questions" />
      <FinalCta locale={locale} />
      <section className="bg-surface px-5 pb-16 sm:px-8" aria-label={r.hero.oac}>
        <div className="mx-auto max-w-4xl space-y-2 text-center text-[13px] leading-relaxed text-muted">
          <p>{fmt(r.disclosure, { rate })}</p>
          <p>{fmt(t.footer.representative, representativeVars(locale, exampleAt(RATE_FLOOR)))}</p>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
