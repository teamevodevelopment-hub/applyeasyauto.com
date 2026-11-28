import type { Metadata, Viewport } from "next";
import { site } from "@/config/site";
import { OG_LOCALE, alternates, otherLocale, type Locale, type PageKey } from "./config";
import { getDictionary } from "./index";

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1, viewportFit: "cover" };

/** Site-wide defaults for a language (used by the root layouts). */
export function rootMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: "%s | easyAuto" },
    description: t.meta.description,
    applicationName: site.name,
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[otherLocale(locale)],
      siteName: site.name,
      title: t.meta.ogTitle,
      description: t.meta.ogDescription,
      images: [{ url: `/og/easyauto-${locale}.png`, width: 1200, height: 630, alt: t.meta.ogTitle }],
    },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false },
  };
}

/** Per-page title, description and hreflang alternates. */
export function pageMetadata(locale: Locale, page: PageKey): Metadata {
  const t = getDictionary(locale);
  const titles: Record<PageKey, string | undefined> = {
    home: undefined,
    apply: t.meta.applyTitle,
    privacy: t.meta.privacyTitle,
    terms: t.meta.termsTitle,
  };
  const descriptions: Record<PageKey, string> = {
    home: t.meta.description,
    apply: t.meta.applyDescription,
    privacy: t.meta.description,
    terms: t.meta.description,
  };
  const title = titles[page];
  return {
    ...(title ? { title } : { title: { absolute: t.meta.title } }),
    description: descriptions[page],
    alternates: alternates(locale, page),
    // Page-level openGraph replaces the layout's, so it is repeated in full here.
    openGraph: {
      type: "website",
      url: alternates(locale, page).canonical,
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[otherLocale(locale)],
      siteName: site.name,
      title: title ? `${title} | easyAuto` : t.meta.ogTitle,
      description: page === "home" ? t.meta.ogDescription : descriptions[page],
      images: [{ url: `/og/easyauto-${locale}.png`, width: 1200, height: 630, alt: t.meta.ogTitle }],
    },
  };
}
