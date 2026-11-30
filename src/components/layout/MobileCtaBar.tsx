"use client";

import { AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import * as m from "motion/react-m";
import { Phone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { sitePhone } from "@/config/site";
import { ROUTES, fmt } from "@/i18n/config";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { track } from "@/lib/tracking";
import { buttonClass } from "../ui/Button";

/** Thumb-reach call to action for phones, shown once the hero has scrolled away. */
export function MobileCtaBar() {
  const locale = useLocale();
  const t = useDict();
  const [show, setShow] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 560));

  return (
    <AnimatePresence>
      {show && (
        <m.div
          key="cta"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] backdrop-blur-lg lg:hidden"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", bounce: 0, visualDuration: 0.3 }}
        >
          <div className="mx-auto flex max-w-md items-center gap-2">
            <Link
              href={ROUTES[locale].apply}
              className={buttonClass("primary", "lg", "flex-1")}
              onClick={() => track("cta_click", { location: "mobile_bar", locale })}
            >
              {t.mobileBar.cta}
            </Link>
            {sitePhone && (
              <a
                href={`tel:${sitePhone.replace(/[^\d+]/g, "")}`}
                aria-label={fmt(t.nav.call, { phone: sitePhone })}
                className={buttonClass("secondary", "lg", "w-14 px-0")}
                onClick={() => track("call_click", { location: "mobile_bar", locale })}
              >
                <Phone className="size-5" />
              </a>
            )}
          </div>
          <p className="mt-1.5 text-center text-xs text-muted">{t.mobileBar.note}</p>
        </m.div>
      )}
    </AnimatePresence>
  );
}
