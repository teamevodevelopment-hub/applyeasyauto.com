"use client";

import { AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import * as m from "motion/react-m";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { sitePhone } from "@/config/site";
import { ROUTES, fmt } from "@/i18n/config";
import { navLinks } from "@/i18n/links";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { buttonClass } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { LanguageSwitch } from "./LanguageSwitch";

export function Header() {
  const locale = useLocale();
  const t = useDict();
  const nav = navLinks(locale, t);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const tel = sitePhone ? `tel:${sitePhone.replace(/[^\d+]/g, "")}` : null;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-[max(env(safe-area-inset-top),0.75rem)] sm:px-5">
        <div
          className={`mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-2xl pl-4 pr-2 transition-[background-color,box-shadow,backdrop-filter] duration-300 sm:h-16 sm:pl-5 ${
            scrolled || open ? "bg-white/85 shadow-[0_8px_30px_-12px_rgb(11_27_51/0.25)] ring-1 ring-line/80 backdrop-blur-xl" : "bg-transparent"
          }`}
        >
          <Logo className="h-7 w-auto sm:h-8" priority href={ROUTES[locale].home} label={t.common.home} />

          <nav aria-label={t.nav.main} className="hidden items-center gap-1 xl:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-[15px] font-semibold whitespace-nowrap text-ink/80 transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {tel && (
              <a href={tel} className="hidden items-center gap-2 rounded-lg px-3 py-2 text-[15px] font-semibold text-ink/80 hover:text-brand-700 2xl:inline-flex">
                <Phone className="size-4" aria-hidden />
                {sitePhone}
              </a>
            )}
            <div className="hidden sm:block">
              <LanguageSwitch />
            </div>
            <Link href={ROUTES[locale].apply} className={buttonClass("primary", "md", "h-10 px-4 text-sm whitespace-nowrap sm:h-11 sm:px-5 sm:text-[15px]")}>
              {t.nav.applyNow}
            </Link>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-xl text-ink hover:bg-brand-50 xl:hidden"
              aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            key="menu"
            id="mobile-menu"
            className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xl xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <m.nav
              aria-label={t.nav.mobile}
              className="flex h-full flex-col px-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-28"
              initial={{ y: -12 }}
              animate={{ y: 0 }}
              exit={{ y: -12 }}
            >
              <ul className="flex flex-col">
                {nav.map((item, i) => (
                  <m.li key={item.href} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i + 0.05, duration: 0.3 }}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between border-b border-line py-5 font-display text-2xl font-bold text-ink"
                    >
                      {item.label}
                      <ArrowRight className="size-5 text-brand-500" aria-hidden />
                    </Link>
                  </m.li>
                ))}
              </ul>
              <LanguageSwitch variant="full" className="mt-4 -ml-3 self-start" />
              <div className="mt-auto space-y-3">
                <Link href={ROUTES[locale].apply} onClick={() => setOpen(false)} className={buttonClass("primary", "lg", "w-full")}>
                  {t.nav.checkMyOptions}
                </Link>
                {tel && (
                  <a href={tel} className={buttonClass("secondary", "lg", "w-full")}>
                    <Phone className="size-4" aria-hidden /> {fmt(t.nav.call, { phone: sitePhone ?? "" })}
                  </a>
                )}
                <p className="pt-2 text-center text-sm text-muted">{t.nav.menuNote}</p>
              </div>
            </m.nav>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
