/**
 * Where a lead came from, in plain words, for the CRM notes and the team email.
 * Built from the first page the visitor landed on (ad click IDs, UTM tags, referrer;
 * see captureAttribution in tracking.ts) and their browser's user agent.
 *
 * For the exact keyword on Google Ads leads, set the campaigns' Final URL suffix to
 * utm_source=google&utm_medium=cpc&utm_campaign={campaignid}&utm_content={creative}&utm_term={keyword}
 */

export type LeadSource = {
  source: string;
  campaign: string | null;
  keyword: string | null;
  ad: string | null;
  device: string | null;
  referrer: string | null;
  clickId: string | null;
  /** One line, e.g. "Source=Google Ads · Keyword=bad credit car loan · Campaign=123 · Device=Android" */
  summary: string;
};

const host = (url: string | undefined) => {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
};

const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|qwant)\./;
const SOCIAL = /(^|\.)(facebook|instagram|fb|messenger|threads|t|x|twitter|linkedin|tiktok|youtube|reddit|pinterest|snapchat)\.(com|net|co|me)$/;

/** Phone or computer, plus whether they were browsing inside the Instagram or Facebook app. */
export function deviceFrom(userAgent: string | null | undefined): string | null {
  const ua = userAgent ?? "";
  if (!ua) return null;
  const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Macintosh|Mac OS X/.test(ua) ? "Mac" : /CrOS/.test(ua) ? "Chromebook" : /Linux/.test(ua) ? "Linux" : "Other";
  const app = /Instagram/.test(ua) ? "Instagram app" : /FBAN|FBAV|FB_IAB|FBIOS/.test(ua) ? "Facebook app" : /TikTok|musical_ly/i.test(ua) ? "TikTok app" : null;
  return app ? `${os} (${app})` : os;
}

export function leadSource(at: Record<string, string> | null | undefined, userAgent?: string | null): LeadSource {
  const a = at ?? {};
  const ref = host(a.referrer);
  const external = ref && !ref.endsWith("applyeasyauto.com") ? ref : "";
  const device = deviceFrom(userAgent);
  const inMetaApp = device?.includes("Instagram app") || device?.includes("Facebook app");

  let source: string;
  if (a.gclid || a.gbraid || a.wbraid) source = "Google Ads";
  else if (a.utm_source) source = [a.utm_source, a.utm_medium].filter(Boolean).join(" / ");
  else if (a.fbclid) source = "Meta ad or post (Facebook/Instagram)";
  else if (external && SEARCH.test(external)) source = `Organic search (${external})`;
  else if (external && SOCIAL.test(external)) source = `Social (${external})`;
  else if (external) source = `Referral (${external})`;
  else if (inMetaApp) source = "Social (opened in the Instagram/Facebook app)";
  else source = "Direct / unknown";

  const clickId = a.gclid ? `GCLID ${a.gclid}` : a.gbraid ? `GBRAID ${a.gbraid}` : a.wbraid ? `WBRAID ${a.wbraid}` : a.fbclid ? `FBCLID ${a.fbclid}` : null;
  const parts: [string, string | null | undefined][] = [
    ["Source", source],
    ["Keyword", a.utm_term],
    ["Campaign", a.utm_campaign],
    ["Ad", a.utm_content],
    ["Device", device],
  ];
  const summary = parts
    .filter((p): p is [string, string] => Boolean(p[1]))
    .map(([k, v]) => `${k}=${v}`)
    .join(" · ");

  return {
    source,
    campaign: a.utm_campaign || null,
    keyword: a.utm_term || null,
    ad: a.utm_content || null,
    device,
    referrer: external || null,
    clickId,
    summary,
  };
}
