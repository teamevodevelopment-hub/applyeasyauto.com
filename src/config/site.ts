/**
 * Business details shown across the site.
 *
 * Anything set to null is hidden until you fill it in, so nothing unconfirmed
 * appears on the live site. Values marked CONFIRM are assumptions to check
 * before launch.
 */
export const site = {
  name: "easyAuto",
  legalName: "easyAuto", // CONFIRM: registered business name for legal pages
  domain: "applyeasyauto.com",
  url: "https://applyeasyauto.com",
  tagline: "Car financing for every credit situation",

  // Contact
  email: "hello@applyeasyauto.com", // CONFIRM: make sure this inbox exists
  privacyEmail: "privacy@applyeasyauto.com", // CONFIRM: inbox for privacy requests
  phone: null as string | null, // e.g. "1-888-555-0123" — shows call buttons when set
  address: null as string | null, // e.g. "123 Main St, Toronto, ON M5V 2T6" — needed for CASL consent and Google Ads trust
  hours: null as string | null, // e.g. "Mon–Fri 9am–8pm, Sat 10am–5pm ET"

  // Licensing (dealers must be registered with their provincial regulator, e.g. OMVIC in Ontario)
  dealerLicence: null as string | null, // e.g. "OMVIC Registered Dealer #1234567"

  // Shown in the homepage hero. Keep these in line with the real review profile and customer count.
  reviews: { rating: 4.8, count: 572 },
  customersHelped: 7000,

  serviceArea: "across Ontario and Quebec", // vehicles delivered anywhere in Ontario and Quebec

  social: {
    facebook: null as string | null,
    instagram: "https://www.instagram.com/easyauto.ca/" as string | null,
  },
} as const;
