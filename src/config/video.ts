import type { Locale } from "@/i18n/config";

/**
 * "How it works" motion graphic for each language. Files live in public/video/.
 * A language set to null shows no video (the French cut isn't delivered yet).
 */
export type HowVideo = { wide: string; tall: string; widePoster: string; tallPoster: string };

const files = (locale: Locale): HowVideo => ({
  wide: `/video/easyauto-how-it-works-${locale}-16x9.mp4`,
  tall: `/video/easyauto-how-it-works-${locale}-4x5.mp4`,
  widePoster: `/video/easyauto-how-it-works-${locale}-16x9.webp`,
  tallPoster: `/video/easyauto-how-it-works-${locale}-4x5.webp`,
});

export const HOW_VIDEO: Record<Locale, HowVideo | null> = {
  en: files("en"),
  fr: null, // set to files("fr") once the French videos are in public/video/
};
