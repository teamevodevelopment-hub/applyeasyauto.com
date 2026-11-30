import { site, sitePhone } from "@/config/site";
import { ROUTES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Calculator } from "../home/Calculator";
import { Deliveries } from "../home/Deliveries";
import { Documents } from "../home/Documents";
import { Faq } from "../home/Faq";
import { FinalCta } from "../home/FinalCta";
import { Hero } from "../home/Hero";
import { MetaReels } from "../home/MetaReels";
import { Partners } from "../home/Partners";
import { HowItWorks } from "../home/HowItWorks";
import { WhoWeHelp } from "../home/WhoWeHelp";
import { WhyUs } from "../home/WhyUs";
import { YourStory } from "../home/YourStory";

export function HomePage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FinancialService",
      name: site.name,
      url: `${site.url}${ROUTES[locale].home === "/" ? "" : ROUTES[locale].home}`,
      logo: `${site.url}/brand/easyauto-logo.png`,
      email: site.email,
      inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
      ...(sitePhone ? { telephone: sitePhone } : {}),
      address: { "@type": "PostalAddress", ...site.postalAddress },
      areaServed: [
        { "@type": "State", name: "Ontario" },
        { "@type": "State", name: locale === "fr" ? "Québec" : "Quebec" },
      ],
      description: t.meta.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
      mainEntity: t.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <Hero />
      <Partners locale={locale} />
      <WhoWeHelp locale={locale} />
      <MetaReels />
      <YourStory locale={locale} />
      <HowItWorks locale={locale} />
      <Deliveries />
      <Calculator />
      <Documents locale={locale} />
      <WhyUs locale={locale} />
      <Faq />
      <FinalCta locale={locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
