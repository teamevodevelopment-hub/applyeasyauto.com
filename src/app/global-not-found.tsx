import type { Metadata } from "next";
import { Manrope, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { site } from "@/config/site";
import en from "@/i18n/en";
import fr from "@/i18n/fr";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-jakarta", weight: ["700", "800"] });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", weight: ["400", "600"] });

export const metadata: Metadata = { metadataBase: new URL(site.url), title: "404 | easyAuto", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en-CA" className={`${jakarta.variable} ${manrope.variable}`}>
      <body className="hero-wash grid min-h-dvh place-items-center px-6 text-center">
        <main className="max-w-xl">
          <p className="font-display text-7xl font-extrabold text-brand-600">404</p>
          <h1 className="mt-4 text-3xl font-extrabold">{en.notFound.title}</h1>
          <p className="mt-2 text-body">{en.notFound.body}</p>
          <p lang="fr-CA" className="mt-6 text-lg font-bold text-ink">{fr.notFound.title}</p>
          <p lang="fr-CA" className="mt-1 text-body">{fr.notFound.body}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="inline-flex h-12 items-center justify-center rounded-xl bg-brand-600 px-6 font-display font-semibold text-white">
              {en.notFound.cta}
            </Link>
            <Link href="/fr" lang="fr-CA" className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 font-display font-semibold text-ink ring-1 ring-line">
              {fr.notFound.cta}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
