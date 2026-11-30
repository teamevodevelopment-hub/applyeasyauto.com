import Link from "next/link";
import { site, sitePhone } from "@/config/site";
import { ROUTES, fmt, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { anchorHref, navLinks } from "@/i18n/links";
import { representativeVars } from "@/lib/finance";
import { Logo } from "../ui/Logo";

export function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const r = ROUTES[locale];
  return (
    <footer className="bg-navy-950 text-white/70">
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-28 sm:px-8 lg:pb-12">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo variant="white" className="h-9 w-auto" href={r.home} label={t.common.home} />
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed">{fmt(t.footer.about, { area: t.common.serviceArea })}</p>
            <Link
              href={r.apply}
              className="mt-6 inline-flex h-11 items-center rounded-xl bg-white px-5 font-display text-[15px] font-semibold text-navy-950 transition-colors hover:bg-brand-50"
            >
              {t.footer.cta}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="font-display text-sm font-semibold text-white">{t.footer.explore}</h2>
              <ul className="mt-4 space-y-3 text-[15px]">
                {[...navLinks(locale, t), { href: anchorHref(locale, t.anchors.faq), label: t.nav.faq }].map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="hover:text-white">{n.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-sm font-semibold text-white">{t.footer.getStarted}</h2>
              <ul className="mt-4 space-y-3 text-[15px]">
                <li><Link href={r.apply} className="hover:text-white">{t.footer.applyOnline}</Link></li>
                <li><Link href={anchorHref(locale, t.anchors.calculator)} className="hover:text-white">{t.footer.estimate}</Link></li>
                <li><Link href={anchorHref(locale, t.anchors.documents)} className="hover:text-white">{t.footer.documents}</Link></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h2 className="font-display text-sm font-semibold text-white">{t.footer.contact}</h2>
              <ul className="mt-4 space-y-3 text-[15px]">
                {sitePhone && (
                  <li>
                    <a href={`tel:${sitePhone.replace(/[^\d+]/g, "")}`} className="hover:text-white">{sitePhone}</a>
                  </li>
                )}
                <li>
                  <a href={`mailto:${site.email}`} className="break-all hover:text-white">{site.email}</a>
                </li>
                {site.address && <li>{site.address}</li>}
                {site.hours && <li>{site.hours}</li>}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 space-y-3 border-t border-white/10 pt-8 text-[13px] leading-relaxed text-white/50">
          <p>{t.footer.disclaimer}</p>
          <p>{fmt(t.footer.representative, representativeVars(locale))}</p>
          <p>
            {fmt(t.footer.dealer, { dealer: site.dealer.name, dealerAddress: site.dealer.address })}
            {site.dealerLicence ? ` ${site.dealerLicence}` : ""}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {site.legalName}. {t.footer.rights}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link href={r.privacy} className="hover:text-white">{t.footer.privacy}</Link></li>
            <li><Link href={r.terms} className="hover:text-white">{t.footer.terms}</Link></li>
            <li>
              <a href={ROUTES[locale === "en" ? "fr" : "en"].home} hrefLang={locale === "en" ? "fr-CA" : "en-CA"} className="hover:text-white">
                {t.nav.switchTo}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
