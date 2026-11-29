import type { Metadata, Viewport } from "next";
import { site } from "@/config/site";
import { BLOG_BASE, BLOG_UI, postBySlug, postPath } from "@/content/blog";
import { RATE_FLOOR, percent } from "@/lib/finance";
import { OG_LOCALE, alternates, fmt, otherLocale, type Locale, type PageKey } from "./config";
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
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    formatDetection: { telephone: false },
  };
}

/** Per-page title, description and hreflang alternates. */
export function pageMetadata(locale: Locale, page: PageKey): Metadata {
  const t = getDictionary(locale);
  const rate = { rate: percent(RATE_FLOOR, locale) };
  const titles: Record<PageKey, string | undefined> = {
    home: undefined,
    apply: t.meta.applyTitle,
    rates: fmt(t.meta.ratesTitle, rate),
    privacy: t.meta.privacyTitle,
    terms: t.meta.termsTitle,
    prime: t.meta.primeTitle,
    contact: t.meta.contactTitle,
  };
  const descriptions: Record<PageKey, string> = {
    home: t.meta.description,
    apply: t.meta.applyDescription,
    rates: fmt(t.meta.ratesDescription, rate),
    privacy: t.meta.description,
    terms: t.meta.description,
    prime: t.meta.primeDescription,
    contact: t.meta.contactDescription,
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

/** The blog is English-only: no French alternates. */
function blogOpenGraph(title: string, description: string, url: string, image?: { url: string; alt: string }) {
  const t = getDictionary("en");
  const images = [image ? { url: image.url, width: 1200, height: 630, alt: image.alt } : { url: "/og/easyauto-en.png", width: 1200, height: 630, alt: t.meta.ogTitle }];
  return {
    openGraph: { url, locale: OG_LOCALE.en, siteName: site.name, title, description, images },
    twitter: { card: "summary_large_image" as const, title, description, images },
  };
}

export const BLOG_FEED = `${BLOG_BASE}/rss.xml`;

export function blogIndexMetadata(): Metadata {
  const og = blogOpenGraph(`${BLOG_UI.metaTitle} | easyAuto`, BLOG_UI.metaDescription, BLOG_BASE);
  return {
    title: BLOG_UI.metaTitle,
    description: BLOG_UI.metaDescription,
    alternates: { canonical: BLOG_BASE, types: { "application/rss+xml": [{ url: BLOG_FEED, title: "easyAuto blog" }] } },
    openGraph: { type: "website", ...og.openGraph },
    twitter: og.twitter,
  };
}

/** Metadata for a blog article, noindex while it's a draft. */
export function postMetadata(slug: string): Metadata {
  const post = postBySlug(slug);
  if (!post) return { title: "404", robots: { index: false } };
  const c = post.en;
  const canonical = postPath(post.id);
  const og = blogOpenGraph(c.title, c.description, canonical, post.ogImage && post.coverImage ? { url: post.ogImage, alt: post.coverImage.alt } : undefined);
  return {
    title: c.title,
    description: c.description,
    alternates: { canonical, types: { "application/rss+xml": [{ url: BLOG_FEED, title: "easyAuto blog" }] } },
    robots: post.draft ? { index: false, follow: false } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      type: "article",
      publishedTime: post.published,
      modifiedTime: post.updated ?? post.published,
      section: c.category,
      authors: [site.url],
      ...og.openGraph,
    },
    twitter: og.twitter,
  };
}
