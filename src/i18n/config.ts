export const LOCALES = ["en", "fr"] as const;
export type Locale = (typeof LOCALES)[number];

export type PageKey = "home" | "apply" | "rates" | "privacy" | "terms" | "prime" | "contact";

/** Every page in both languages. French URLs use French slugs. */
export const ROUTES: Record<Locale, Record<PageKey, string>> = {
  en: { home: "/", apply: "/apply", rates: "/rates", privacy: "/privacy", terms: "/terms", prime: "/back-to-prime", contact: "/contact" },
  fr: { home: "/fr", apply: "/fr/demande", rates: "/fr/taux", privacy: "/fr/confidentialite", terms: "/fr/conditions", prime: "/fr/retour-au-credit-prime", contact: "/fr/nous-joindre" },
};

export const HTML_LANG: Record<Locale, string> = { en: "en-CA", fr: "fr-CA" };
export const OG_LOCALE: Record<Locale, string> = { en: "en_CA", fr: "fr_CA" };

export const otherLocale = (l: Locale): Locale => (l === "en" ? "fr" : "en");

/** Find which page a pathname is, so the language switcher can jump to its twin. */
export function pageKeyFor(pathname: string): PageKey {
  for (const l of LOCALES) {
    for (const [key, path] of Object.entries(ROUTES[l]) as [PageKey, string][]) {
      if (path === pathname || (path !== "/" && pathname === `${path}/`)) return key;
    }
  }
  return "home";
}

/** Replace {placeholders} in a translated string. */
export function fmt(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}

/** hreflang alternates for a page. */
export function alternates(locale: Locale, page: PageKey) {
  return {
    canonical: ROUTES[locale][page],
    languages: {
      "en-CA": ROUTES.en[page],
      "fr-CA": ROUTES.fr[page],
      "x-default": ROUTES.en[page],
    },
  };
}
