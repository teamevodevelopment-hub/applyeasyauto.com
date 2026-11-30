"use client";

import { ArrowUpRight, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { fmt } from "@/i18n/config";
import { useDict } from "@/i18n/LocaleProvider";
import { track } from "@/lib/tracking";
import { SectionHeading } from "../ui/SectionHeading";

// Files in /public/meta: reel-N-poster.webp (~20 KB), reel-N-preview.mp4 (6 s, silent, ~250 KB)
// and reel-N.mp4 (full, with sound, loaded only when opened). Reels 4 and 5 share most of
// their footage, so they sit apart in the row.
const REELS = [1, 4, 2, 6, 3, 5, 7];
const src = (n: number, kind: "poster" | "preview" | "full") =>
  kind === "poster" ? `/meta/reel-${n}-poster.webp` : kind === "preview" ? `/meta/reel-${n}-preview.mp4` : `/meta/reel-${n}.mp4`;

/**
 * "Our Presence on Meta": the team's Instagram and Facebook reels in a row that drifts by
 * on its own (CSS only, on the compositor). Cheap by design: posters first, a silent 6 s
 * preview loads and plays only while its card is on screen, the row pauses when the section
 * is out of view or hovered, and the full video (with sound) loads only when a card is tapped.
 * Data Saver gets posters only; reduced motion gets a still, swipeable row.
 */
export function MetaReels() {
  const t = useDict().social;
  const section = useRef<HTMLElement>(null);
  const track_ = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  // Pause the drift while the section is off screen, so it costs nothing there.
  useEffect(() => {
    const el = section.current;
    const row = track_.current;
    if (!el || !row) return;
    const io = new IntersectionObserver(([e]) => row.toggleAttribute("data-paused", !e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play a card's silent preview only while it's on screen; load it the first time it is.
  useEffect(() => {
    const row = track_.current;
    if (!row) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (saveData || reduced) return; // posters only
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) {
            if (!v.src && v.dataset.src) v.src = v.dataset.src;
            void v.play().catch(() => {});
          } else if (!v.paused) v.pause();
        }
      },
      { threshold: 0.5 },
    );
    row.querySelectorAll("video[data-src]").forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, []);

  // The full video plays in a native modal dialog (focus, Esc and the backdrop are handled by the browser).
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  const openReel = (n: number) => {
    setOpen(n);
    track("meta_reel_open", { reel: n });
  };

  const card = (n: number, i: number, clone: boolean) => (
    <li key={`${clone ? "c" : "o"}${n}`} className="shrink-0">
      <button
        type="button"
        onClick={() => openReel(n)}
        tabIndex={clone ? -1 : undefined}
        aria-label={fmt(t.play, { n: i + 1, total: REELS.length })}
        className="group relative block aspect-[9/16] w-[170px] overflow-hidden rounded-[1.25rem] bg-navy-950 shadow-[var(--shadow-card)] ring-1 ring-line transition-transform duration-300 hover:-translate-y-1 sm:w-[210px] lg:w-[230px]"
      >
        {/* The poster is a lazy image (a video's poster attribute downloads with the page). */}
        {/* eslint-disable-next-line @next/next/no-img-element -- already a 20 KB WebP at display size */}
        <img src={src(n, "poster")} alt="" loading="lazy" decoding="async" width={360} height={640} className="absolute inset-0 size-full object-cover" />
        <video
          data-src={src(n, "preview")}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden
          className="absolute inset-0 size-full object-cover"
        />
        <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-950/70 to-transparent" aria-hidden />
        <span className="absolute bottom-3 left-3 grid size-10 place-items-center rounded-full bg-white/90 text-navy-950 shadow-sm transition-transform group-hover:scale-110" aria-hidden>
          <Play className="ml-0.5 size-4 fill-current" />
        </span>
      </button>
    </li>
  );

  return (
    <section ref={section} className="overflow-hidden bg-surface py-20 sm:py-28" aria-labelledby="meta-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="meta-title" eyebrow={t.eyebrow} title={t.title} body={t.body} />
      </div>

      <div className="marquee-wrap reels-viewport marquee-mask mt-12 sm:mt-16">
        <div ref={track_} className="marquee reels-track py-2" style={{ ["--marquee-duration" as string]: "55s" }} data-paused>
          <ul className="flex gap-4 pr-4 sm:gap-5 sm:pr-5">{REELS.map((n, i) => card(n, i, false))}</ul>
          <ul className="marquee-clone flex gap-4 pr-4 sm:gap-5 sm:pr-5" aria-hidden>
            {REELS.map((n, i) => card(n, i, true))}
          </ul>
        </div>
      </div>

      {site.social.instagram && (
        <div className="mt-10 text-center">
          <a
            href={site.social.instagram}
            target="_blank"
            rel="noopener"
            onClick={() => track("social_click", { network: "instagram", location: "meta_reels" })}
            className="inline-flex items-center gap-1.5 font-display text-[15px] font-bold text-brand-700 hover:text-brand-800"
          >
            {t.follow} <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      )}

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        aria-label={t.title}
        className="m-auto max-h-[92dvh] w-[min(92vw,26rem)] overflow-visible bg-transparent p-0 backdrop:bg-navy-950/80 backdrop:backdrop-blur-sm"
      >
        {open !== null && (
          <div className="relative">
            <video
              key={open}
              src={src(open, "full")}
              poster={src(open, "poster")}
              controls
              autoPlay
              playsInline
              className="aspect-[9/16] max-h-[92dvh] w-full rounded-2xl bg-black object-contain"
            />
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label={t.close}
              className="absolute -top-3 -right-3 grid size-10 place-items-center rounded-full bg-white text-navy-950 shadow-lg hover:bg-brand-50"
            >
              <X className="size-5" />
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}
