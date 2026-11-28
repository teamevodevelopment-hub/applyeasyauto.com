"use client";

import { MapPin, Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";
import { PROVINCES, formatPostal } from "@/lib/application";
import { FieldError, SelectInput, TextInput, inputClass } from "./Fields";

/**
 * Home address with Google Places (New) autocomplete.
 * Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to turn on the search; without it (or if
 * Google fails to load) the visitor simply types the address into plain fields.
 */
export const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export type Address = { street: string; unit: string; city: string; province: string; postalCode: string; placeId: string };
type Errors = Partial<Record<"address" | "street" | "city" | "province" | "postalCode", string>>;

// Minimal shapes of the Places library we use (no @types/google.maps needed).
type Component = { longText: string; shortText: string; types: string[] };
type PlaceLike = { id?: string; addressComponents?: Component[]; fetchFields: (o: { fields: string[] }) => Promise<unknown> };
type Prediction = { text: { toString(): string }; mainText?: { toString(): string }; secondaryText?: { toString(): string }; toPlace: () => PlaceLike };
type Suggestion = { placePrediction: Prediction | null };
type PlacesLib = {
  AutocompleteSessionToken: new () => object;
  AutocompleteSuggestion: { fetchAutocompleteSuggestions: (req: Record<string, unknown>) => Promise<{ suggestions: Suggestion[] }> };
};

let placesPromise: Promise<PlacesLib> | null = null;

/** Load the Maps JavaScript API once, then the Places library. */
function loadPlaces(locale: Locale): Promise<PlacesLib> {
  if (placesPromise) return placesPromise;
  placesPromise = new Promise<PlacesLib>((resolve, reject) => {
    const w = window as unknown as { google?: { maps?: { importLibrary?: (n: string) => Promise<unknown> } }; __eaMapsReady?: () => void };
    const done = () => w.google!.maps!.importLibrary!("places").then((lib) => resolve(lib as PlacesLib), reject);
    if (w.google?.maps?.importLibrary) return void done();
    w.__eaMapsReady = done;
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(MAPS_KEY)}&v=weekly&loading=async&libraries=places&language=${locale}&region=CA&callback=__eaMapsReady`;
    s.async = true;
    s.onerror = () => reject(new Error("maps failed to load"));
    document.head.appendChild(s);
  }).catch((e) => {
    placesPromise = null;
    throw e;
  });
  return placesPromise;
}

function parse(components: Component[]): Omit<Address, "unit" | "placeId"> & { unit?: string } {
  const get = (type: string, short = false) => {
    const c = components.find((x) => x.types.includes(type));
    return c ? (short ? c.shortText : c.longText) : "";
  };
  const number = get("street_number");
  const route = get("route");
  const province = get("administrative_area_level_1", true);
  return {
    street: [number, route].filter(Boolean).join(" "),
    unit: get("subpremise") || undefined,
    city: get("locality") || get("sublocality_level_1") || get("postal_town") || get("administrative_area_level_3"),
    province: (PROVINCES as readonly string[]).includes(province) ? province : "",
    postalCode: formatPostal(get("postal_code")),
  };
}

export function AddressField({
  locale,
  t,
  value,
  onChange,
  manual,
  setManual,
  errors,
}: {
  locale: Locale;
  t: Dictionary["apply"];
  value: Address;
  onChange: (patch: Partial<Address>) => void;
  manual: boolean;
  setManual: (v: boolean) => void;
  errors: Errors;
}) {
  const f = t.fields;
  const id = useId();
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Prediction[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const lib = useRef<PlacesLib | null>(null);
  const token = useRef<object | null>(null);
  const searchMode = Boolean(MAPS_KEY) && !manual;
  const chosen = searchMode && Boolean(value.placeId && value.street);

  // Load Google only when the search box is actually shown.
  useEffect(() => {
    if (!searchMode || lib.current) return;
    loadPlaces(locale)
      .then((l) => (lib.current = l))
      .catch(() => setManual(true)); // fall back to typing it in
  }, [searchMode, locale, setManual]);

  // Debounced suggestions while typing.
  useEffect(() => {
    if (!searchMode || chosen || query.trim().length < 3) return;
    const timer = setTimeout(async () => {
      const l = lib.current;
      if (!l) return;
      token.current ??= new l.AutocompleteSessionToken();
      try {
        const { suggestions } = await l.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: query,
          sessionToken: token.current,
          includedRegionCodes: ["ca"],
          includedPrimaryTypes: ["street_address", "premise", "subpremise"],
          language: locale,
        });
        setItems(suggestions.map((s) => s.placePrediction).filter((p): p is Prediction => Boolean(p)).slice(0, 5));
        setActive(-1);
        setOpen(true);
      } catch {
        setItems([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, searchMode, chosen, locale]);

  const pick = async (p: Prediction) => {
    setOpen(false);
    setQuery(p.text.toString());
    try {
      const place = p.toPlace();
      await place.fetchFields({ fields: ["addressComponents", "id"] });
      const parsed = parse(place.addressComponents ?? []);
      token.current = null; // a session ends with a place selection
      onChange({ ...parsed, unit: parsed.unit ?? value.unit, placeId: place.id ?? "" });
      if (!parsed.street || !parsed.city || !parsed.province || !parsed.postalCode) setManual(true); // let them fill the gaps
    } catch {
      setManual(true);
    }
  };

  const listId = `${id}-list`;
  const toggle = (
    <button
      type="button"
      onClick={() => {
        setManual(!manual);
        setOpen(false);
      }}
      className="mt-2 text-[14px] font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700"
    >
      {manual ? f.addressSearch : f.addressManual}
    </button>
  );

  if (searchMode) {
    return (
      <div>
        {chosen ? (
          <div>
            <p className="mb-1.5 text-[15px] font-semibold text-ink">{f.address}</p>
            <div className="flex items-start justify-between gap-3 rounded-lg border border-brand-600 bg-brand-50/60 px-3.5 py-3">
              <p className="flex gap-2.5 text-[15px] leading-snug text-ink">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
                <span>
                  {value.street}
                  <br />
                  {value.city}, {value.province} {value.postalCode}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  onChange({ street: "", city: "", province: "", postalCode: "", placeId: "" });
                  setQuery("");
                }}
                className="shrink-0 text-[14px] font-semibold text-brand-700 hover:text-brand-800"
              >
                {locale === "fr" ? "Modifier" : "Change"}
              </button>
            </div>
            <TextInput
              className="mt-4 sm:max-w-[12rem]"
              label={f.unit}
              optional={t.optional}
              name="unit"
              autoComplete="address-line2"
              value={value.unit}
              onChange={(v) => onChange({ unit: v })}
            />
          </div>
        ) : (
          <div className="relative">
            <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold text-ink">
              {f.address}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id={id}
                role="combobox"
                aria-expanded={open && items.length > 0}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
                aria-invalid={Boolean(errors.address) || undefined}
                aria-describedby={errors.address ? `${id}-err` : undefined}
                autoComplete="off"
                placeholder={f.addressPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => items.length && setOpen(true)}
                onBlur={() => setTimeout(() => setOpen(false), 150)}
                onKeyDown={(e) => {
                  if (!open || !items.length) return;
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((a) => (a + 1) % items.length);
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
                  } else if (e.key === "Enter" && active >= 0) {
                    e.preventDefault();
                    pick(items[active]);
                  } else if (e.key === "Escape") {
                    setOpen(false);
                  }
                }}
                className={`${inputClass(Boolean(errors.address))} pl-10`}
              />
            </div>
            {open && items.length > 0 && (
              <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-float)]">
                {items.map((p, i) => (
                  <li
                    key={p.text.toString()}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(p)}
                    className={`flex cursor-pointer items-start gap-2.5 px-3.5 py-3 text-[15px] ${i === active ? "bg-brand-50" : "hover:bg-surface"}`}
                  >
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
                    <span>
                      <span className="font-semibold text-ink">{(p.mainText ?? p.text).toString()}</span>
                      {p.secondaryText && <span className="block text-[13px] text-muted">{p.secondaryText.toString()}</span>}
                    </span>
                  </li>
                ))}
                <li className="px-3.5 py-1.5 text-right text-[11px] text-muted">Powered by Google</li>
              </ul>
            )}
            <FieldError id={`${id}-err`} message={errors.address} />
          </div>
        )}
        {!chosen && toggle}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <TextInput label={f.street} name="street" autoComplete="address-line1" value={value.street} onChange={(v) => onChange({ street: v, placeId: "" })} error={errors.street} />
        <TextInput label={f.unit} optional={t.optional} name="unit" autoComplete="address-line2" value={value.unit} onChange={(v) => onChange({ unit: v })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_9rem]">
        <TextInput label={f.city} name="city" autoComplete="address-level2" value={value.city} onChange={(v) => onChange({ city: v })} error={errors.city} />
        <SelectInput
          label={f.province}
          name="province"
          autoComplete="address-level1"
          placeholder={f.choose}
          value={value.province}
          onChange={(v) => onChange({ province: v })}
          options={PROVINCES.map((p) => ({ value: p, label: t.options.provinces[p] }))}
          error={errors.province}
        />
        <TextInput
          label={f.postalCode}
          name="postalCode"
          autoComplete="postal-code"
          autoCapitalize="characters"
          maxLength={7}
          value={value.postalCode}
          onChange={(v) => onChange({ postalCode: formatPostal(v) })}
          error={errors.postalCode}
        />
      </div>
      {MAPS_KEY && toggle}
    </div>
  );
}
