"use client";

import { AlertCircle } from "lucide-react";
import { useId } from "react";

/** Shared input look: plain, high-contrast, 16px text so iOS doesn't zoom. */
export const inputClass = (invalid?: boolean) =>
  `block h-12 w-full rounded-lg border bg-white px-3.5 text-[16px] text-ink placeholder:text-muted/80 transition-[border-color,box-shadow] outline-none focus:ring-4 ${
    invalid ? "border-red-500 focus:border-red-500 focus:ring-red-100" : "border-[#cdd6e4] hover:border-[#b5c1d4] focus:border-brand-500 focus:ring-brand-100"
  }`;

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[14px] font-medium text-red-600">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {message}
    </p>
  );
}

/** Label above, help or error below. Children get the ids through a render prop. */
export function Field({
  label,
  help,
  error,
  optional,
  className = "",
  children,
}: {
  label: string;
  help?: string;
  error?: string;
  optional?: string;
  className?: string;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => React.ReactNode;
}) {
  const id = useId();
  const helpId = `${id}-help`;
  const errId = `${id}-err`;
  const describedBy = [error ? errId : null, help ? helpId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold text-ink">
        {label} {optional && <span className="font-normal text-muted">({optional})</span>}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {help && !error && (
        <p id={helpId} className="mt-1.5 text-[14px] text-muted">
          {help}
        </p>
      )}
      <FieldError id={errId} message={error} />
    </div>
  );
}

export function TextInput({
  label,
  help,
  error,
  optional,
  value,
  onChange,
  className,
  ...rest
}: {
  label: string;
  help?: string;
  error?: string;
  optional?: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "className">) {
  return (
    <Field label={label} help={help} error={error} optional={optional} className={className}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={inputClass(invalid)}
          {...rest}
        />
      )}
    </Field>
  );
}

export function MoneyInput({ label, help, error, value, onChange, name }: { label: string; help?: string; error?: string; value: string; onChange: (v: string) => void; name: string }) {
  return (
    <Field label={label} help={help} error={error}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[16px] text-muted" aria-hidden>
            $
          </span>
          <input
            id={id}
            name={name}
            inputMode="numeric"
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={`${inputClass(invalid)} pl-7`}
          />
        </div>
      )}
    </Field>
  );
}

export function SelectInput({
  label,
  error,
  value,
  onChange,
  options,
  placeholder,
  name,
  autoComplete,
}: {
  label: string;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  name: string;
  autoComplete?: string;
}) {
  return (
    <Field label={label} error={error}>
      {({ id, describedBy, invalid }) => (
        <select
          id={id}
          name={name}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={`${inputClass(invalid)} appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='16'%20height='16'%20fill='none'%20stroke='%237f8ba1'%20stroke-width='2'%3E%3Cpath%20d='m4%206%204%204%204-4'/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_0.9rem_center] bg-no-repeat pr-10 ${value ? "" : "text-muted"}`}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value} className="text-ink">
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

const selectSmall = (invalid: boolean, filled: boolean) =>
  `${inputClass(invalid)} appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='16'%20height='16'%20fill='none'%20stroke='%237f8ba1'%20stroke-width='2'%3E%3Cpath%20d='m4%206%204%204%204-4'/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9 ${filled ? "" : "text-muted"}`;

/** Two side-by-side selects in one labelled group (years + months, or month/day/year). */
export function SelectGroup({
  legend,
  error,
  parts,
}: {
  legend: string;
  error?: string;
  parts: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; name: string; autoComplete?: string }[];
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="mb-1.5 block text-[15px] font-semibold text-ink">{legend}</legend>
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${parts.length}, minmax(0, 1fr))` }}>
        {parts.map((p) => (
          <div key={p.name}>
            <label htmlFor={`${id}-${p.name}`} className="sr-only">
              {p.label}
            </label>
            <select
              id={`${id}-${p.name}`}
              name={p.name}
              autoComplete={p.autoComplete}
              value={p.value}
              onChange={(e) => p.onChange(e.target.value)}
              aria-invalid={(Boolean(error) && !p.value) || undefined}
              className={selectSmall(Boolean(error) && !p.value, Boolean(p.value))}
            >
              <option value="" disabled>
                {p.label}
              </option>
              {p.options.map((o) => (
                <option key={o.value} value={o.value} className="text-ink">
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <FieldError id={`${id}-err`} message={error} />
    </fieldset>
  );
}

/** A group of large radio options (cards). */
export function RadioCards<T extends string>({
  legend,
  help,
  error,
  name,
  value,
  onChange,
  options,
  columns = "grid-cols-2 sm:grid-cols-3",
}: {
  legend: string;
  help?: string;
  error?: string;
  name: string;
  value: string;
  onChange: (v: T) => void;
  options: { value: T; label: string; sub?: string; icon?: React.ComponentType<{ className?: string }> }[];
  columns?: string;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={error ? `${id}-err` : help ? `${id}-help` : undefined}>
      <legend className="mb-1.5 block text-[15px] font-semibold text-ink">{legend}</legend>
      {help && (
        <p id={`${id}-help`} className="-mt-1 mb-2.5 text-[14px] text-muted">
          {help}
        </p>
      )}
      <div className={`grid gap-2.5 ${columns}`}>
        {options.map((o) => {
          const checked = value === o.value;
          const Icon = o.icon;
          return (
            <label
              key={o.value}
              className={`relative flex min-h-12 min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border bg-white px-3 py-3 sm:gap-3 sm:px-3.5 transition-[border-color,box-shadow,background-color] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100 ${
                checked ? "border-brand-600 bg-brand-50/60 shadow-[inset_0_0_0_1px_var(--color-brand-600)]" : error ? "border-red-400" : "border-[#cdd6e4] hover:border-[#b5c1d4]"
              }`}
            >
              <input type="radio" name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
              <span
                className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${checked ? "border-brand-600" : "border-[#b5c1d4]"}`}
                aria-hidden
              >
                {checked && <span className="size-2.5 rounded-full bg-brand-600" />}
              </span>
              {Icon && <Icon className={`hidden size-5 shrink-0 sm:block ${checked ? "text-brand-600" : "text-muted"}`} />}
              <span className="min-w-0 break-words hyphens-auto">
                <span className="block text-[15px] leading-snug font-semibold text-ink">{o.label}</span>
                {o.sub && <span className="block text-[13px] text-muted">{o.sub}</span>}
              </span>
            </label>
          );
        })}
      </div>
      <FieldError id={`${id}-err`} message={error} />
    </fieldset>
  );
}
