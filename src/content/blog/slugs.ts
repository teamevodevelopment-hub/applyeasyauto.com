/**
 * The blog is English-only. URL slug of every article, kept separate from the
 * article text so it stays cheap to import.
 */
export const BLOG_SLUGS: Record<string, string> = {
  "bad-credit": "bad-credit-car-loans-ontario-quebec",
  "consumer-proposal": "car-loan-consumer-proposal-bankruptcy",
  newcomer: "car-loans-for-newcomers-to-canada",
  "credit-score-needed": "credit-score-for-car-loan-canada",
  "oac-meaning": "what-does-oac-mean-car-loan",
  "proposal-timing": "car-loan-after-consumer-proposal",
  "bankruptcy-ontario": "car-loan-after-bankruptcy-ontario",
  "no-credit-history": "car-loan-no-credit-history-canada",
  "work-permit": "car-loan-on-work-permit-canada",
  "long-term-loans": "84-vs-96-month-car-loan",
  "co-signer": "co-signer-car-loan-canada",
  "down-payment": "down-payment-car-loan-bad-credit",
  "soft-vs-hard-check": "soft-vs-hard-credit-check-car-loan",
  "rates-explained": "car-loan-interest-rates-canada",
  "biweekly-vs-monthly": "bi-weekly-vs-monthly-car-payments",
  "negative-equity": "negative-equity-car-trade-in-canada",
  "afford": "how-much-car-can-i-afford-canada",
  "self-employed": "self-employed-car-loan-canada",
  "gig-workers": "car-loan-for-delivery-and-rideshare-drivers",
  "odsp-pension": "car-loan-on-odsp-or-pension-income",
  "repossession": "car-loan-after-repossession",
  "collections": "car-loan-with-collections-on-credit-report",
  "refinance": "refinance-car-loan-canada",
  "rebuild-credit": "rebuild-credit-with-car-loan",
};

export const BLOG_BASE = "/blog";

export const postPath = (id: string) => `${BLOG_BASE}/${BLOG_SLUGS[id]}`;
