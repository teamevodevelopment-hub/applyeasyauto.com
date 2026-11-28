"use client";

import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DELIVERIES, DELIVERIES_STEP, INSTAGRAM_URL, postUrl, vehicleName, type Delivery } from "@/config/deliveries";
import { ROUTES, fmt } from "@/i18n/config";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { track } from "@/lib/tracking";
import { Reveal } from "../motion/Reveal";
import { ButtonLink, buttonClass } from "../ui/Button";

const src = (id: string, w: number) => `/deliveries/${id}-${w}.webp`;
const srcSet = (id: string) => `${src(id, 480)} 480w, ${src(id, 720)} 720w, ${src(id, 960)} 960w`;

function InstagramGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

function Card({ item, index, onOpen }: { item: Delivery; index: number; onOpen: (i: number) => void }) {
  const locale = useLocale();
  const t = useDict().deliveries;
  const name = vehicleName(item, locale);
  return (
    <button
      type="button"
      data-delivery={index}
      onClick={() => onOpen(index)}
      aria-label={fmt(t.open, { vehicle: name })}
      className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[1.25rem] bg-brand-50 text-left shadow-[var(--shadow-card)] ring-1 ring-line/70"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP with srcset */}
      <img
        src={src(item.id, 720)}
        srcSet={srcSet(item.id)}
        sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 74vw"
        alt={fmt(t.alt, { vehicle: name })}
        width={item.width}
        height={item.height}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        style={item.focus ? { objectPosition: item.focus } : undefined}
      />
      <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-navy-950/85 via-navy-950/40 to-transparent" aria-hidden />
      <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-bold text-success-700 shadow-sm">
        <Check className="size-3.5" strokeWidth={3} aria-hidden /> {t.badge}
      </span>
      <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-navy-950/40 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden>
        <Maximize2 className="size-4" />
      </span>
      <span className="absolute inset-x-0 bottom-0 p-4">
        <span className="block text-[12px] font-semibold tracking-wide text-white/75">{item.year}</span>
        <span className="block font-display text-[17px] leading-tight font-bold text-white">{item.vehicle}</span>
      </span>
    </button>
  );
}

function Lightbox({ index, onClose, onStep }: { index: number | null; onClose: () => void; onStep: (dir: 1 | -1) => void }) {
  const locale = useLocale();
  const t = useDict().deliveries;
  const ref = useRef<HTMLDialogElement>(null);
  const startX = useRef<number | null>(null);
  const item = index === null ? null : DELIVERIES[index];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (index !== null && !el.open) el.showModal();
    if (index === null && el.open) el.close();
    document.documentElement.style.overflow = index !== null ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, onStep]);

  const name = item ? vehicleName(item, locale) : "";
  const nav = "grid size-11 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20";

  return (
    <dialog
      ref={ref}
      aria-label={t.dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-navy-950/90 backdrop:backdrop-blur-sm"
    >
      {item && (
        <div
          className="flex h-full flex-col items-center justify-center gap-4 px-4 py-6 sm:px-20"
          onClick={(e) => e.target === e.currentTarget && onClose()}
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerUp={(e) => {
            if (startX.current === null) return;
            const dx = e.clientX - startX.current;
            startX.current = null;
            if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1);
          }}
        >
          <button type="button" onClick={onClose} aria-label={t.close} className={`${nav} absolute top-[max(env(safe-area-inset-top),1rem)] right-4`}>
            <X className="size-5" aria-hidden />
          </button>

          <figure className="flex max-h-full w-full max-w-[34rem] flex-col overflow-hidden rounded-[1.25rem] bg-navy-900 shadow-2xl ring-1 ring-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP */}
            <img
              key={item.id}
              src={src(item.id, 960)}
              alt={fmt(t.alt, { vehicle: name })}
              width={item.width}
              height={item.height}
              className="max-h-[68dvh] w-full object-contain"
              draggable={false}
            />
            <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 p-4 sm:p-5">
              <div>
                <p className="inline-flex items-center gap-1 text-[12px] font-bold text-success-50">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden /> {t.badge} · {fmt(t.counter, { n: (index ?? 0) + 1, total: DELIVERIES.length })}
                </p>
                <p className="font-display text-xl font-bold text-white">{name}</p>
              </div>
              <a href={postUrl(item.id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/75 hover:text-white">
                <InstagramGlyph className="size-4" /> {t.instagram}
              </a>
            </figcaption>
          </figure>

          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={() => onStep(-1)} aria-label={t.prev} className={nav}>
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <ButtonLink href={ROUTES[locale].apply} variant="light" size="md" className="px-4 whitespace-nowrap sm:px-5" onClick={() => track("cta_click", { location: "deliveries_lightbox", locale })}>
              {t.cta} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <button type="button" onClick={() => onStep(1)} aria-label={t.next} className={nav}>
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/** Real customer deliveries from easyAuto's Instagram, with a full-screen viewer. */
export function Deliveries() {
  const locale = useLocale();
  const t = useDict().deliveries;
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(DELIVERIES_STEP); // desktop grid only; phones get every photo in the swipe row
  const [progress, setProgress] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const firstNew = useRef<number | null>(null);

  // After "Show more", move keyboard focus to the first new photo.
  useEffect(() => {
    if (firstNew.current === null) return;
    listRef.current?.querySelector<HTMLButtonElement>(`[data-delivery="${firstNew.current}"]`)?.focus({ preventScroll: true });
    firstNew.current = null;
  }, [shown]);

  const showMore = () => {
    firstNew.current = shown;
    setShown((n) => Math.min(n + DELIVERIES_STEP, DELIVERIES.length));
    track("deliveries_show_more", { shown: Math.min(shown + DELIVERIES_STEP, DELIVERIES.length), locale });
  };

  const onRowScroll = () => {
    const el = listRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    setProgress(el.scrollLeft / (el.scrollWidth - el.clientWidth));
  };

  const openAt = (i: number) => {
    setOpen(i);
    track("delivery_photo_open", { vehicle: vehicleName(DELIVERIES[i], "en"), locale });
  };
  const step = useCallback((dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + DELIVERIES.length) % DELIVERIES.length)), []);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section className="relative overflow-hidden bg-white py-20 sm:py-28" aria-labelledby="deliveries-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
            <h2 id="deliveries-title" className="mt-3 text-[2.25rem] leading-[1.05] font-extrabold sm:text-6xl">
              {t.titleA} <span className="text-gradient">{t.titleB}</span>
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed sm:text-lg">{t.body}</p>
          </div>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "md", "w-fit shrink-0")}>
            <InstagramGlyph className="size-4" /> {t.follow}
          </a>
        </Reveal>
      </div>

      <Reveal className="mt-10 sm:mt-14">
        <ul
          ref={listRef}
          onScroll={onRowScroll}
          className="no-scrollbar mx-auto flex max-w-6xl snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-8 lg:grid-cols-4 lg:gap-5 lg:pb-12"
        >
          {DELIVERIES.map((item, i) => (
            <li
              key={item.id}
              className={`w-[74%] shrink-0 snap-start sm:w-auto lg:[&:nth-child(4n+2)]:translate-y-12 lg:[&:nth-child(4n+4)]:translate-y-12 ${
                i >= shown ? "sm:hidden" : i >= DELIVERIES_STEP ? "sm:animate-[fade-up_0.5s_ease-out_both]" : ""
              }`}
            >
              <Card item={item} index={i} onOpen={openAt} />
            </li>
          ))}
        </ul>
        {/* Phones: swipe progress. Desktop: show more, then Instagram once everything is out. */}
        <div className="mx-auto mt-4 flex max-w-xs items-center gap-3 px-5 sm:hidden" aria-hidden>
          <span className="text-[12px] font-semibold whitespace-nowrap text-muted">{t.swipe}</span>
          <span className="h-1 flex-1 overflow-hidden rounded-full bg-brand-100">
            <span className="block h-full rounded-full bg-brand-600 transition-[width] duration-150" style={{ width: `${Math.max(8, progress * 100)}%` }} />
          </span>
        </div>
        <div className="mt-10 hidden justify-center sm:flex">
          {shown < DELIVERIES.length ? (
            <button type="button" onClick={showMore} className={buttonClass("secondary", "md")}>
              {t.more} <ChevronDown className="size-4" aria-hidden />
            </button>
          ) : (
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "md")}>
              <InstagramGlyph className="size-4" /> {t.follow}
            </a>
          )}
        </div>
      </Reveal>

      <Lightbox index={open} onClose={close} onStep={step} />
    </section>
  );
}
