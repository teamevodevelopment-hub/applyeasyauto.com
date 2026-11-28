"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { HowVideo as Files } from "@/config/video";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { track } from "@/lib/tracking";

const WIDE = "(min-width: 640px)";

/**
 * Muted, looping explainer. Nothing downloads until the player is near the
 * screen (good for mobile ad traffic); 4:5 on phones, 16:9 from 640px up.
 * Pauses off-screen, and never autoplays for people who prefer reduced motion.
 */
export function HowVideo({ files }: { files: Files }) {
  const t = useDict().how.video;
  const locale = useLocale();
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) userPaused.current = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSrc((s) => s ?? (window.matchMedia(WIDE).matches ? files.wide : files.tall));
          if (!userPaused.current) el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [files]);

  // Start playback once the source has been attached.
  useEffect(() => {
    if (src && !userPaused.current) ref.current?.play().catch(() => {});
  }, [src]);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (!src) setSrc(window.matchMedia(WIDE).matches ? files.wide : files.tall);
    if (el.paused) {
      userPaused.current = false;
      el.play().catch(() => {});
      track("video_play", { video: "how_it_works", locale });
    } else {
      userPaused.current = true;
      el.pause();
    }
  };

  const toggleSound = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
    if (!el.muted) {
      userPaused.current = false;
      el.play().catch(() => {});
      track("video_sound_on", { video: "how_it_works", locale });
    }
  };

  const btn =
    "grid size-11 place-items-center rounded-full bg-navy-950/75 text-white shadow-lg ring-1 ring-white/15 backdrop-blur transition hover:bg-navy-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <figure className="mx-auto max-w-4xl">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-[#eef3fb] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)] ring-1 ring-white/15 sm:aspect-video">
        <picture>
          <source media={WIDE} srcSet={files.widePoster} />
          <img src={files.tallPoster} alt="" width={864} height={1080} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        </picture>
        <video
          ref={ref}
          src={src ?? undefined}
          muted
          loop
          playsInline
          preload="none"
          aria-label={t.label}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={toggle}
          className={`absolute inset-0 size-full cursor-pointer object-cover transition-opacity duration-300 ${src ? "opacity-100" : "opacity-0"}`}
        />
        {!playing && (
          <button type="button" onClick={toggle} aria-label={t.play} className="absolute inset-0 grid place-items-center">
            <span className="grid size-16 place-items-center rounded-full bg-brand-600 text-white shadow-xl ring-4 ring-white/40">
              <Play className="ml-1 size-7 fill-current" aria-hidden />
            </span>
          </button>
        )}
        <div className="absolute right-3 bottom-3 flex gap-2">
          {playing && (
            <button type="button" onClick={toggle} aria-label={t.pause} className={btn}>
              <Pause className="size-5 fill-current" aria-hidden />
            </button>
          )}
          <button type="button" onClick={toggleSound} aria-label={muted ? t.soundOn : t.soundOff} aria-pressed={!muted} className={btn}>
            {muted ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      <figcaption className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-white/60">{t.caption}</figcaption>
    </figure>
  );
}
