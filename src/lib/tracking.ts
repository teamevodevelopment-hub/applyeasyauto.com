"use client";

/**
 * Google Ads / Analytics helpers. Events go to window.dataLayer, so they work
 * with Google Tag Manager (set NEXT_PUBLIC_GTM_ID) and can be mapped to
 * conversions there. Click IDs and UTM tags are kept for the session and sent
 * with the lead, so offline conversions can be matched back to the ad.
 */

type DataLayerEvent = Record<string, unknown> & { event: string };

declare global {
  interface Window {
    dataLayer?: DataLayerEvent[];
  }
}

const ATTRIBUTION_KEY = "ea-attribution";
const ATTRIBUTION_PARAMS = ["gclid", "gbraid", "wbraid", "fbclid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

export function track(event: string, data: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...data });
}

/** Store ad click IDs and UTM tags from the landing URL (first touch wins). */
export function captureAttribution() {
  try {
    const params = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const key of ATTRIBUTION_PARAMS) {
      const value = params.get(key);
      if (value) found[key] = value.slice(0, 200);
    }
    const existing = readAttribution();
    if (Object.keys(found).length && !existing.gclid) {
      window.sessionStorage.setItem(
        ATTRIBUTION_KEY,
        JSON.stringify({ ...existing, ...found, landingPage: (window.location.pathname + window.location.search).slice(0, 300), referrer: document.referrer.slice(0, 300) }),
      );
    }
  } catch {}
}

export function readAttribution(): Record<string, string> {
  try {
    return JSON.parse(window.sessionStorage.getItem(ATTRIBUTION_KEY) || "{}");
  } catch {
    return {};
  }
}
