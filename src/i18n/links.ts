import type { Dictionary } from "./en";
import { ROUTES, type Locale } from "./config";

/** Main navigation for a language: anchors on that language's homepage. */
export function navLinks(locale: Locale, t: Dictionary) {
  const home = ROUTES[locale].home === "/" ? "/" : `${ROUTES[locale].home}/`;
  return [
    { href: `${home}#${t.anchors.how}`, label: t.nav.howItWorks },
    { href: `${home}#${t.anchors.who}`, label: t.nav.whoWeHelp },
    { href: `${home}#${t.anchors.calculator}`, label: t.nav.calculator },
    { href: `${home}#${t.anchors.faq}`, label: t.nav.faq },
  ];
}

export const anchorHref = (locale: Locale, anchor: string) =>
  `${ROUTES[locale].home === "/" ? "/" : `${ROUTES[locale].home}/`}#${anchor}`;
