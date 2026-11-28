"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { ROUTES } from "@/i18n/config";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { Reveal } from "../motion/Reveal";

function Item({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <div className={`rounded-2xl ring-1 transition-[background-color,box-shadow] duration-300 ${open ? "bg-white shadow-[var(--shadow-card)] ring-brand-200" : "bg-white/60 ring-line hover:bg-white"}`}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left font-display text-[17px] font-bold text-ink sm:px-6"
        >
          {q}
          <m.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={{ type: "spring", bounce: 0, visualDuration: 0.25 }}
            className={`grid size-8 shrink-0 place-items-center rounded-full ${open ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-600"}`}
          >
            <Plus className="size-4" aria-hidden />
          </m.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <m.div
            id={id}
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", bounce: 0, visualDuration: 0.3 }}
            style={{ overflow: "hidden" }}
          >
            <p className="px-5 pb-6 text-[15px] leading-relaxed sm:px-6">{a}</p>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type FaqData = { eyebrow: string; title: string; body: string; cta: string; items: readonly { q: string; a: string }[] };

/** FAQ accordion. Defaults to the homepage FAQ; other pages pass their own `data`. */
export function Faq({ data, sectionId }: { data?: FaqData; sectionId?: string } = {}) {
  const locale = useLocale();
  const dict = useDict();
  const t = data ?? dict.faq;
  const [open, setOpen] = useState(0);
  return (
    <section id={sectionId ?? dict.anchors.faq} className="bg-surface py-20 sm:py-28" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
          <h2 id="faq-title" className="mt-3 text-[2rem] leading-[1.1] font-extrabold sm:text-5xl sm:leading-[1.08]">
            {t.title}
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed">{t.body}</p>
          <Link href={ROUTES[locale].apply} className="mt-6 inline-flex font-display font-bold text-brand-600 hover:text-brand-800">
            {t.cta}
          </Link>
        </Reveal>
        <div className="space-y-3">
          {t.items.map((f, i) => (
            <Item key={f.q} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
