import { ArrowRight, Building2, Check, Clock, Mail, MapPin, MessageCircleQuestion, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { site } from "@/config/site";
import { ROUTES, fmt, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { anchorHref } from "@/i18n/links";
import { FinalCta } from "../home/FinalCta";
import { Reveal } from "../motion/Reveal";
import { ButtonLink } from "../ui/Button";

/** Contact: the fastest route (apply online), then email, office, dealer and privacy contacts. */
export function ContactPage({ locale }: { locale: Locale }) {
  const d = getDictionary(locale);
  const t = d.contact;
  const address = site.address ?? "";
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  // A plain Google Maps embed: needs no API key. Loaded lazily, so it costs nothing until scrolled to.
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed&hl=${locale}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: `${site.url}${ROUTES[locale].contact}`,
    inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
    mainEntity: {
      "@type": "FinancialService",
      "@id": `${site.url}/#organization`,
      name: site.name,
      url: site.url,
      email: site.email,
      ...(site.phone ? { telephone: site.phone } : {}),
      address: { "@type": "PostalAddress", ...site.postalAddress },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: site.email,
        ...(site.phone ? { telephone: site.phone } : {}),
        areaServed: ["CA-ON", "CA-QC"],
        availableLanguage: ["English", "French"],
      },
    },
  };

  const card = "rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-line";
  const iconBox = "grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600";

  return (
    <>
      <section className="hero-wash relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-20" aria-labelledby="contact-title">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div>
            <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
            <h1 id="contact-title" className="mt-4 text-[2.5rem] leading-[1.05] font-extrabold sm:text-6xl lg:text-[4rem]">
              {t.titleA} <span className="text-gradient">{t.titleB}</span>
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed sm:text-xl sm:leading-relaxed">{t.body}</p>
            <div className="mt-8 flex gap-2.5 sm:gap-3 [&>a]:whitespace-nowrap">
              <ButtonLink href={ROUTES[locale].apply} className="max-sm:flex-1 max-sm:px-3 max-sm:text-[15px]">
                {t.ctaPrimary} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href={`mailto:${site.email}`} variant="secondary" className="max-sm:flex-1 max-sm:px-3 max-sm:text-[15px]">
                <Mail className="size-4" aria-hidden /> {t.ctaSecondary}
              </ButtonLink>
            </div>
          </div>

          {/* The fastest route: the application itself */}
          <div className="navy-glow relative overflow-hidden rounded-[1.75rem] p-7 sm:p-9">
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" aria-hidden />
            <div className="relative">
              <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold text-white ring-1 ring-white/15">{t.apply.tag}</span>
              <h2 className="mt-4 text-2xl leading-tight font-extrabold !text-white sm:text-[1.9rem]">{t.apply.title}</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-white/70">{t.apply.body}</p>
              <ul className="mt-5 space-y-2.5 text-[15px] text-white/85">
                {t.apply.points.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-success-600 text-white">
                      <Check className="size-3.5" strokeWidth={3} aria-hidden />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <ButtonLink href={ROUTES[locale].apply} variant="light" className="mt-7 w-full">
                {t.apply.cta} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24" aria-labelledby="ways-title">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 id="ways-title" className="text-3xl font-extrabold sm:text-4xl">{t.waysTitle}</h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              <Reveal className={card}>
                <div className="flex gap-4">
                  <span className={iconBox}><Mail className="size-5" aria-hidden /></span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold">{t.email.title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed">{t.email.body}</p>
                    <a href={`mailto:${site.email}`} className="mt-2 inline-block font-semibold break-all text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700">
                      {site.email}
                    </a>
                  </div>
                </div>
              </Reveal>

              {site.phone && (
                <Reveal className={card}>
                  <div className="flex gap-4">
                    <span className={iconBox}><Phone className="size-5" aria-hidden /></span>
                    <div>
                      <h3 className="text-lg font-bold">{t.phone.title}</h3>
                      <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="mt-1 inline-block font-semibold text-brand-700 hover:underline">{site.phone}</a>
                    </div>
                  </div>
                </Reveal>
              )}

              <Reveal className={card}>
                <div className="flex gap-4">
                  <span className={iconBox}><MapPin className="size-5" aria-hidden /></span>
                  <div>
                    <h3 className="text-lg font-bold">{t.office.title}</h3>
                    <address className="mt-1 text-[15px] leading-relaxed not-italic">{address}</address>
                    {site.hours && (
                      <p className="mt-2 flex items-center gap-1.5 text-[15px]">
                        <Clock className="size-4 text-brand-500" aria-hidden /> <span className="sr-only">{t.hours}: </span>{site.hours}
                      </p>
                    )}
                    <a href={directions} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
                      {t.office.directions} <ArrowRight className="size-4" aria-hidden />
                    </a>
                  </div>
                </div>
              </Reveal>

              <Reveal className={card}>
                <div className="flex gap-4">
                  <span className={iconBox}><Building2 className="size-5" aria-hidden /></span>
                  <div>
                    <h3 className="text-lg font-bold">{t.dealer.title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed">{fmt(t.dealer.body, { dealer: site.dealer.name })}</p>
                    <p className="mt-2 text-[14px] text-muted">{site.dealer.name} · {site.dealer.address}</p>
                    {site.dealerLicence && <p className="mt-1 text-[14px] text-muted">{site.dealerLicence}</p>}
                  </div>
                </div>
              </Reveal>

              <Reveal className={card}>
                <div className="flex gap-4">
                  <span className={iconBox}><ShieldCheck className="size-5" aria-hidden /></span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold">{t.privacy.title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed">{t.privacy.body}</p>
                    <a href={`mailto:${site.privacyEmail}`} className="mt-2 inline-block font-semibold break-all text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700">
                      {site.privacyEmail}
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal className="min-h-[22rem] overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-card)] ring-1 ring-line lg:min-h-full">
              <iframe
                title={t.mapTitle}
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-full min-h-[22rem] w-full border-0"
              />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-surface pt-16 pb-12 sm:pt-20" aria-labelledby="contact-faq">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex gap-4">
            <span className={iconBox}><MessageCircleQuestion className="size-5" aria-hidden /></span>
            <div>
              <h2 id="contact-faq" className="text-xl font-extrabold sm:text-2xl">{t.faq.title}</h2>
              <p className="mt-1 text-[16px] leading-relaxed">{t.faq.body}</p>
            </div>
          </div>
          <Link href={anchorHref(locale, d.anchors.faq)} className="inline-flex shrink-0 items-center gap-1.5 self-start font-display font-bold text-brand-700 hover:text-brand-800 sm:self-auto">
            {t.faq.cta} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      <FinalCta locale={locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
