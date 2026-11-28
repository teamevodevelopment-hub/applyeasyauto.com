# easyAuto website (applyeasyauto.com)

Bilingual (English and Canadian French) lead-generation site for easyAuto car financing: a mobile-first landing page and a conversational application, with vehicle delivery across Ontario and Quebec.

- **Stack:** Next.js 16 (App Router), Tailwind CSS 4, Motion for React, Lucide icons, Zod.
- **English pages:** `/`, `/apply`, `/privacy`, `/terms`.
- **French pages:** `/fr`, `/fr/demande`, `/fr/confidentialite`, `/fr/conditions`.
- **Also:** a bilingual 404, `sitemap.xml` with hreflang, `robots.txt`, favicon, and a share image per language.
- **Language switch:** the EN/FR button jumps to the same page in the other language. Each page declares its twin for Google (hreflang).
- **Lead endpoint:** `POST /api/leads` validates every field and forwards the lead to your webhook.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start   # production build
```

## Settings

Copy `.env.example` to `.env.local` and fill in:

| Variable | What it does |
| --- | --- |
| `LEAD_WEBHOOK_URL` | Every completed application is POSTed here as JSON (CRM, Zapier, Make, Google Sheets…). **Without it, leads are accepted but go nowhere.** |
| `NEXT_PUBLIC_GTM_ID` | Loads Google Tag Manager. |

The site pushes these dataLayer events for Google Ads and Analytics:

- `cta_click` and `hero_vehicle_pick`
- `apply_start`
- `apply_step` (one per question, for funnel drop-off)
- `lead_submitted` (map this to your Google Ads conversion)
- `call_click`

Ad click IDs (`gclid`, `gbraid`, `wbraid`) and UTM tags are captured on landing and sent with each lead, for offline conversion imports.

Every event and every lead carries `locale` (`en` or `fr`). In the lead JSON, `"language": "fr"` means the specialist should call back in French.

For French Google Ads campaigns, use `/fr` and `/fr/demande` as final URLs.

## Before launch: checklist

### Business details
`src/config/site.ts` holds every business detail. Anything left `null` stays hidden.
- [ ] Phone number. It turns on the call buttons in the header, the mobile bar and the result screen.
- [ ] Mailing address. CASL requires one in consent requests, and it builds trust for Google Ads.
- [ ] Provincial dealer registration, e.g. OMVIC #.
- [ ] Legal business name.
- [ ] Hours.
- [ ] Service area.
- [ ] Confirm `hello@` and `privacy@applyeasyauto.com` inboxes exist.

### Rates
`src/lib/finance.ts` holds the example APR for each credit band.
- [ ] Replace them with your lenders' real ranges.
- [ ] Every figure must stay under Canada's 35% APR criminal-rate cap. Advertising credit above it is also an offence.

### Claims to confirm are true for your process
- [ ] **"Soft credit check / won't affect your credit score"**: only if your first pull really is a soft inquiry.
- [ ] **"No SIN needed"**.
- [ ] **"No obligation", "free to apply"**.
- [ ] **"A specialist calls you back"**.
- [ ] **"We do not sell your personal information"** (privacy policy).

### Legal review
The privacy policy and terms, in both languages, are drafts written to PIPEDA and Quebec Law 25 principles.
- [ ] Have a lawyer review them and the consent text in the application.
- [ ] Law 25 expects the name or title of your person in charge of protecting personal information to be published. Add it to both privacy pages.
- [ ] Quebec's Consumer Protection Act has its own rules for credit advertising. The French copy already uses "taux de crédit", "frais de crédit" and "obligation totale", but a Quebec compliance review is recommended before advertising there.
- [ ] Have a native Quebec French speaker proofread `src/i18n/fr.ts`.

### Google Ads
- [ ] **Policy:** Google's *personal loans* policy excludes car loans. Google is extending Financial Services Verification to Canada from early 2027, so expect to verify your licence.
- [ ] **Disclosure:** the site already shows a representative example (APR, term, payment, cost of borrowing, OAC) in the footer, calculator and terms.
- [ ] **Images:** they were generated with OpenArt (Nano Banana Pro). Confirm your OpenArt plan includes commercial use.

## Where things live

- `src/i18n/en.ts` and `src/i18n/fr.ts` hold **all site copy**. Edit text there, not in components. Both files must keep the same shape (TypeScript enforces it).
- `src/i18n/config.ts` holds the URLs for each page in each language.
- `src/app/(en)/` holds the English routes and `src/app/fr/` the French routes. Both render the shared page components in `src/components/pages/`.

- `src/components/apply/` holds the conversational application. Question order and logic are in `steps.ts`; the wording is in the dictionaries.
- `src/lib/application.ts` holds the answer options and the server-side validation schema.
- `src/components/home/` holds the homepage sections.
- `docs/hyperframes-video-prompt.md` is the prompt for the How it works motion graphic.
- `COMPETITOR-ANALYSIS.md` holds the research on carloanscanada.com and 401auto.ca.
