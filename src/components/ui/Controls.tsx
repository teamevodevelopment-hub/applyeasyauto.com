"use client";

import { useId } from "react";

export function Slider({
  label,
  format,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  /** Formats the value and the min/max labels. */
  format: (v: number) => string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[15px] font-semibold text-ink">
          {label}
        </label>
        <span className="font-display text-lg font-bold text-ink tabular-nums">{format(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        className="range mt-2"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--fill" as string]: `${fill}%` }}
      />
      <div className="flex justify-between text-xs font-medium text-muted">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}

export function Chips<T extends string | number>({
  label,
  options,
  value,
  onChange,
  render,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  render: (v: T) => React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-[15px] font-semibold text-ink">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o === value;
          return (
            <button
              key={String(o)}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o)}
              className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition-[background-color,color,box-shadow] duration-200 ${
                active ? "bg-brand-600 text-white shadow-[var(--shadow-button)]" : "bg-white text-ink ring-1 ring-line hover:ring-brand-300"
              }`}
            >
              {render(o)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
