/**
 * The blog is English-only. URL slug of every article, kept separate from the
 * article text so it stays cheap to import.
 */
export const BLOG_SLUGS: Record<string, string> = {
  "bad-credit": "bad-credit-car-loans-ontario-quebec",
  "consumer-proposal": "car-loan-consumer-proposal-bankruptcy",
  newcomer: "car-loans-for-newcomers-to-canada",
};

export const BLOG_BASE = "/blog";

export const postPath = (id: string) => `${BLOG_BASE}/${BLOG_SLUGS[id]}`;
