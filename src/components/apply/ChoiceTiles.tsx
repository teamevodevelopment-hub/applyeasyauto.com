"use client";

import { Check, ChevronRight } from "lucide-react";
import { FieldError } from "./Fields";

type Option<T extends string> = { value: T; label: string; sub?: string; icon?: React.ComponentType<{ className?: string }> };

/**
 * Big tap targets for a one-question screen. Picking one answers the question
 * (the form moves on by itself), so each option is a button, not a radio.
 */
export function ChoiceTiles<T extends string>({
  labelledBy,
  options,
  value,
  onPick,
  error,
  errorId,
  layout = "list",
}: {
  labelledBy: string;
  options: Option<T>[];
  value: string;
  onPick: (v: T) => void;
  error?: string;
  errorId: string;
  layout?: "tiles" | "list";
}) {
  const tiles = layout === "tiles";
  return (
    <div>
      <div
        role="group"
        aria-labelledby={labelledBy}
        aria-describedby={error ? errorId : undefined}
        className={`grid gap-2.5 sm:gap-3 ${tiles ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}
      >
        {options.map((o) => {
          const on = value === o.value;
          const Icon = o.icon;
          const ring = on
            ? "border-brand-600 bg-brand-50 shadow-[inset_0_0_0_1px_var(--color-brand-600)]"
            : error
              ? "border-red-400 bg-white"
              : "border-[#cdd6e4] bg-white hover:border-brand-400 hover:bg-brand-50/40";
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(o.value)}
              className={`group relative rounded-xl border text-left transition-[border-color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${ring} ${
                tiles ? "flex min-h-28 flex-col items-center justify-center gap-2.5 px-3 py-5 text-center sm:min-h-32" : "flex min-h-14 items-center gap-3 px-4 py-3.5"
              }`}
            >
              {Icon && (
                <Icon className={`${tiles ? "size-8" : "size-5"} shrink-0 ${on ? "text-brand-600" : "text-brand-500/70 group-hover:text-brand-600"}`} />
              )}
              <span className={`min-w-0 ${tiles ? "" : "flex-1"}`}>
                <span className="block font-display text-[16px] leading-snug font-bold text-ink">{o.label}</span>
                {o.sub && <span className="block text-[13.5px] text-muted">{o.sub}</span>}
              </span>
              {tiles ? (
                on && (
                  <span className="absolute top-2.5 right-2.5 grid size-5 place-items-center rounded-full bg-brand-600 text-white">
                    <Check className="size-3" strokeWidth={3.5} aria-hidden />
                  </span>
                )
              ) : on ? (
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
                  <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
                </span>
              ) : (
                <ChevronRight className="size-5 shrink-0 text-muted/70 group-hover:text-brand-600" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
