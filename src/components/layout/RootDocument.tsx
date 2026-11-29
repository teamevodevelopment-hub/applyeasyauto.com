import { Manrope, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { HTML_LANG, type Locale } from "@/i18n/config";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { MotionProvider } from "../providers/MotionProvider";
import { SamePageLinks } from "./SamePageLinks";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-jakarta", weight: ["600", "700", "800"], display: "swap" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", weight: ["400", "500", "600", "700"], display: "swap" });

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

export function RootDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    // data-scroll-behavior: our CSS scrolls smoothly for in-page links, and since Next 16 that
    // also applies to page changes unless this is set, so a new page would glide from the old
    // scroll position and stop partway down instead of opening at the top.
    <html lang={HTML_LANG[locale]} className={`${jakarta.variable} ${manrope.variable}`} data-scroll-behavior="smooth">
      <body className="min-h-dvh">
        {GTM_ID && (
          <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        )}
        <LocaleProvider locale={locale}>
          <MotionProvider>{children}</MotionProvider>
          <SamePageLinks />
        </LocaleProvider>
      </body>
    </html>
  );
}
