import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileCtaBar } from "./MobileCtaBar";

export function SiteChrome({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = getDictionary(locale);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        {t.common.skipToContent}
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer locale={locale} />
      <MobileCtaBar />
    </>
  );
}
