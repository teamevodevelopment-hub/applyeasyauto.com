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
  url: "https://www.applyeasyauto.com", // the live domain serves www; the bare domain redirects here
  tagline: "Car financing for every credit situation",

  // Contact
  email: "hello@applyeasyauto.com",
  privacyEmail: "privacy@applyeasyauto.com", // CONFIRM: inbox for privacy requests
  phone: "+1 613-706-1627" as string | null, // always shown on the Contact page
  // Also show the phone in the header, phone menu, bottom bar, footer, call-to-action banners,
  // the after-application screen and the homepage schema. Off: the number lives on Contact only.
  phoneSitewide: false,
  address: "6104 Perth St, Richmond, ON K0A 2Z0" as string | null, // easyAuto's office (CASL sender address, footer, privacy contact)
  postalAddress: { streetAddress: "6104 Perth St", addressLocality: "Richmond", addressRegion: "ON", postalCode: "K0A 2Z0", addressCountry: "CA" },
  hours: null as string | null, // e.g. "Mon–Fri 9am–8pm, Sat 10am–5pm ET"

  // easyAuto's finance specialists are OMVIC-registered with this dealer, which submits
  // applications to lenders through its Dealertrack portal.
  dealer: { name: "Trucktown", address: "57 Lombard St, Smiths Falls, ON K7A 4G4" },
  // Licensing (dealers must be registered with their provincial regulator, e.g. OMVIC in Ontario)
  dealerLicence: null as string | null, // CONFIRM: OMVIC registration number, e.g. "OMVIC registration #1234567"

  // Shown in the homepage hero. Keep these in line with the real review profile and customer count.
  reviews: { rating: 4.8, count: 572 },
  customersHelped: 7000,

  serviceArea: "across Ontario and Quebec", // vehicles delivered anywhere in Ontario and Quebec

  social: {
    facebook: null as string | null,
    instagram: "https://www.instagram.com/easyauto.ca/" as string | null,
  },
} as const;

/** The phone number for site-wide places (header, footer, banners), or null when it's kept to the Contact page. */
export const sitePhone: string | null = site.phoneSitewide ? site.phone : null;
