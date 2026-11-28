import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { LOCALES, ROUTES, type PageKey } from "@/i18n/config";

const PRIORITY: Record<PageKey, number> = { home: 1, apply: 0.9, privacy: 0.3, terms: 0.3 };

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.keys(ROUTES.en) as PageKey[];
  return LOCALES.flatMap((locale) =>
    pages.map((page) => ({
      url: `${site.url}${ROUTES[locale][page] === "/" ? "" : ROUTES[locale][page]}`,
      changeFrequency: page === "home" ? ("weekly" as const) : ("monthly" as const),
      priority: PRIORITY[page],
      alternates: {
        languages: {
          "en-CA": `${site.url}${ROUTES.en[page] === "/" ? "" : ROUTES.en[page]}`,
          "fr-CA": `${site.url}${ROUTES.fr[page]}`,
        },
      },
    })),
  );
}
