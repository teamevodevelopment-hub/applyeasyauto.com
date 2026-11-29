import { BLOG_BASE, BLOG_UI } from "@/content/blog/slugs-ui";
import type { Dictionary } from "./en";
import { ROUTES, type Locale } from "./config";

/** Main navigation for a language: homepage anchors, Rates, Back to Prime, (English only) the blog, and Contact. */
export function navLinks(locale: Locale, t: Dictionary) {
  const home = ROUTES[locale].home === "/" ? "/" : `${ROUTES[locale].home}/`;
  return [
    { href: `${home}#${t.anchors.who}`, label: t.nav.whoWeHelp },
    { href: `${home}#${t.anchors.how}`, label: t.nav.howItWorks },
    { href: `${home}#${t.anchors.calculator}`, label: t.nav.calculator },
    { href: ROUTES[locale].rates, label: t.nav.rates },
    { href: ROUTES[locale].prime, label: t.nav.prime },
    // The blog is English-only, so it's only in the English menu.
    ...(locale === "en" ? [{ href: BLOG_BASE, label: BLOG_UI.navLabel }] : []),
    { href: ROUTES[locale].contact, label: t.nav.contact },
  ];
}

export const anchorHref = (locale: Locale, anchor: string) =>
  `${ROUTES[locale].home === "/" ? "/" : `${ROUTES[locale].home}/`}#${anchor}`;
