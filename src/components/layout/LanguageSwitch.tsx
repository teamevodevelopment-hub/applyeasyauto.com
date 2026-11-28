"use client";

import { Globe } from "lucide-react";
import { usePathname } from "next/navigation";
import { ROUTES, otherLocale, pageKeyFor } from "@/i18n/config";
import { useDict, useLocale } from "@/i18n/LocaleProvider";

/** Links to the same page in the other language. A plain <a> because each language has its own root layout. */
export function LanguageSwitch({ variant = "compact", className = "" }: { variant?: "compact" | "full"; className?: string }) {
  const locale = useLocale();
  const t = useDict();
  const pathname = usePathname();
  const target = otherLocale(locale);
  // Pages with no twin (the English-only blog) fall back to the other language's homepage.
  const href = ROUTES[target][pageKeyFor(pathname)];

  return (
    <a
      href={href}
      hrefLang={target === "fr" ? "fr-CA" : "en-CA"}
      lang={target === "fr" ? "fr-CA" : "en-CA"}
      aria-label={t.nav.switchLabel}
      className={`inline-flex items-center gap-1.5 rounded-lg font-semibold text-ink/80 transition-colors hover:bg-brand-50 hover:text-brand-700 ${
        variant === "compact" ? "h-10 px-2.5 text-sm" : "h-12 px-3 text-base"
      } ${className}`}
    >
      <Globe className="size-4" aria-hidden />
      {variant === "compact" ? t.nav.switchToShort : t.nav.switchTo}
    </a>
  );
}
