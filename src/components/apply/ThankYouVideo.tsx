"use client";

import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ThankYouVideo as Files } from "@/config/video";
import { useDict, useLocale } from "@/i18n/LocaleProvider";
import { track } from "@/lib/tracking";

type Status = "idle" | "playing" | "paused" | "ended";

/**
 * The fox's thank-you message on the "application received" screen.
 * It tries to play with sound (the visitor just tapped Submit); when the browser
 * refuses, it plays muted, since every line is also on screen as text, and offers
 * "Tap for sound", which restarts it so the whole message is heard.
 * No autoplay for people who prefer reduced motion. The page reads fine without it.
 */
export function ThankYouVideo({ files }: { files: Files }) {
  const t = useDict().apply.result.video;
  const locale = useLocale();
  const ref = useRef<HTMLVideoElement>(null);
  const started = useRef(false);
  const heard = useRef(false); // has the visitor heard it with sound yet?
  const [status, setStatus] = useState<Status>("idle");
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || started.current) return;
    started.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.muted = false;
    el.play()
      .then(() => {
        heard.current = true;
        track("thankyou_video_start", { sound: true, locale });
      })
      .catch(() => {
        el.muted = true;
        setMuted(true);
        el.play()
          .then(() => track("thankyou_video_start", { sound: false, locale }))
          .catch(() => {}); // stays on the poster with a play button
      });
  }, [locale]);

  const play = (fromStart = false) => {
    const el = ref.current;
    if (!el) return;
    if (fromStart) el.currentTime = 0;
    el.play().catch(() => {});
  };

  const soundOn = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = false;
    setMuted(false);
    play(!heard.current); // the first time, start over so they hear the whole message
    heard.current = true;
    track("thankyou_video_sound_on", { locale });
  };

  const toggleSound = () => {
    const el = ref.current;
    if (!el) return;
    if (el.muted) return soundOn();
    el.muted = true;
    setMuted(true);
  };

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (status === "playing") return el.pause();
    if (status === "idle") {
      heard.current ||= !el.muted;
      track("thankyou_video_start", { sound: !el.muted, locale, manual: true });
    }
    play(status === "ended");
  };

  const replay = () => {
    const el = ref.current;
    if (!el) return;
    if (el.muted) {
      el.muted = false; // a replay is a tap, so it can have sound
      setMuted(false);
    }
    heard.current = true;
    play(true);
    track("thankyou_video_replay", { locale });
  };

  if (failed) return null;

  const btn =
    "grid size-10 place-items-center rounded-full bg-navy-950/70 text-white shadow-lg ring-1 ring-white/15 backdrop-blur transition hover:bg-navy-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

  return (
    <figure className="mx-auto w-full max-w-sm md:mx-0">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-50 shadow-[0_24px_60px_-28px_rgb(10_29_61/0.45)] ring-1 ring-line">
        <video
          ref={ref}
          src={files.src}
          poster={files.poster}
          playsInline
          preload="auto"
          aria-label={t.label}
          aria-describedby="thankyou-transcript"
          onPlay={() => setStatus("playing")}
          onPause={(e) => !e.currentTarget.ended && setStatus("paused")}
          onEnded={() => {
            setStatus("ended");
            track("thankyou_video_complete", {
              locale,
              sound: !ref.current?.muted,
            });
          }}
          onError={() => setFailed(true)}
          onClick={() => (muted && status === "playing" ? soundOn() : toggle())}
          className="absolute inset-0 size-full cursor-pointer object-cover"
        />

        {/* Muted fallback: one big, obvious way to hear it. */}
        {muted && status === "playing" && (
          <button
            type="button"
            onClick={soundOn}
            className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-brand-600 px-5 py-3 font-display text-[15px] font-bold whitespace-nowrap text-white shadow-xl ring-4 ring-white/50 transition hover:bg-brand-700 motion-safe:animate-[ty-pulse_2s_ease-in-out_infinite]"
          >
            <Volume2 className="size-5" aria-hidden /> {t.tapForSound}
          </button>
        )}

        {(status === "idle" || status === "paused") && (
          <button
            type="button"
            onClick={toggle}
            aria-label={t.play}
            className="absolute inset-0 grid place-items-center"
          >
            <span className="grid size-16 place-items-center rounded-full bg-brand-600 text-white shadow-xl ring-4 ring-white/50">
              <Play className="ml-1 size-7 fill-current" aria-hidden />
            </span>
          </button>
        )}

        {status === "ended" && (
          <button
            type="button"
            onClick={replay}
            className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-5 py-3 font-display text-[15px] font-bold whitespace-nowrap text-navy-900 shadow-xl transition hover:bg-brand-50"
          >
            <RotateCcw className="size-4" aria-hidden /> {t.replay}
          </button>
        )}

        {status === "playing" && !muted && (
          <div className="absolute right-3 bottom-3 flex gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-label={t.pause}
              className={btn}
            >
              <Pause className="size-5 fill-current" aria-hidden />
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? t.soundOn : t.soundOff}
              aria-pressed={!muted}
              className={btn}
            >
              {muted ? (
                <VolumeX className="size-5" aria-hidden />
              ) : (
                <Volume2 className="size-5" aria-hidden />
              )}
            </button>
          </div>
        )}
      </div>
      <figcaption id="thankyou-transcript" className="sr-only">
        {t.transcript}
      </figcaption>
    </figure>
  );
}
