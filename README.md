# easyAuto website (applyeasyauto.com)

Bilingual (English and Canadian French) lead-generation site for easyAuto car financing: a mobile-first landing page and a four-step application form, with vehicle delivery across Ontario and Quebec.

- **Stack:** Next.js 16 (App Router), Tailwind CSS 4, Motion for React, Lucide icons, Zod.
- **English pages:** `/`, `/apply`, `/rates`, `/blog`, `/privacy`, `/terms`.
- **French pages:** `/fr`, `/fr/demande`, `/fr/taux`, `/fr/confidentialite`, `/fr/conditions`.
- **Blog:** English only, at `/blog`. It appears in the English menu only.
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
| `LEAD_WEBHOOK_URL` | Your CRM's inbound webhook (LeadConnector / GoHighLevel "webhook-trigger" link). Every application is POSTed here, **including unfinished ones**, in the CRM's format: flat fields such as `First Name`, `Phone`, `Monthly Income`, `UTM Source`, plus an `ADF Lead Summary` (XML). The format is built in `src/lib/lead-crm.ts`. Keep the link in Vercel only, never in the code: anyone with it can create leads. **Without it, leads are accepted but go nowhere** (apart from the email below). |
| `RESEND_API_KEY`, `LEAD_EMAIL_TO`, `LEAD_EMAIL_FROM` | Emails each **finished** application to `LEAD_EMAIL_TO` (comma-separate several addresses) through Resend, as a stopgap before a CRM. Verify `applyeasyauto.com` in Resend first. Replying to the email replies to the applicant. Unfinished applications are not emailed; they only go to the webhook. Works alongside `LEAD_WEBHOOK_URL`. |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Turns on address search in the application (Google Maps JavaScript API with **Places API (New)** enabled). Restrict the key to your domains in Google Cloud. Without it, people type their address into plain fields. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_VERIFY_SERVICE_SID`, `TWILIO_API_KEY`, `TWILIO_API_SECRET` | Turns on the text-message code check for the applicant's phone (Twilio Verify). Applicants can't submit until the code is entered; if texts are unavailable (Twilio down or out of credit) they continue and the lead arrives with `Phone Verified: "false"`. Your CRM receives `Phone Verified` (`"true"`, `"false"`, or empty when the check is off). Redeploy after setting. |
| `NEXT_PUBLIC_GTM_ID` | Loads Google Tag Manager. |

The site pushes these dataLayer events for Google Ads and Analytics:

- `cta_click` and `hero_vehicle_pick`
- `apply_start`
- `apply_step` (one per step, for funnel drop-off)
- `lead_contact_captured` (name, email and phone entered; a good secondary conversion)
- `lead_submitted` (map this to your Google Ads conversion)
- `call_click`
- `video_play` and `video_sound_on` (the How it works video)

Ad click IDs (`gclid`, `gbraid`, `wbraid`) and UTM tags are captured on landing and sent with each lead, for offline conversion imports.

Every event and every lead carries `locale` (`en` or `fr`). In the lead JSON, `"language": "fr"` means the specialist should call back in French.

For French Google Ads campaigns, use `/fr` and `/fr/demande` as final URLs.

## How applications are recorded

Each applicant reaches the CRM webhook **once**, because every webhook starts the CRM's automation (a new opportunity and a text to the applicant):
- **They submit:** the complete application is sent.
- **They entered a phone number, then left without submitting** (closed the tab, switched apps, locked the phone): one partial lead is sent, with everything they'd filled in so far. Leaving from the text-code step only counts if the page closes, since people switch to Messages to read the code.
- If someone leaves (partial sent), comes back in the same tab and then submits, the CRM gets the complete one too, with the same `Lead ID` (the reference, e.g. `EA-E5C15C`), email and phone. Set the workflow to **create or update** the contact and opportunity, and turn **Allow re-entry** off, so that case can't text them twice.
- Separately, the team gets a **"Partial lead, call now" email** (via Resend) the moment a phone number is entered, and the full "New application" email on submit.
- Progress is kept in the visitor's browser tab (sessionStorage), so a reload doesn't lose answers.
- `Lead Stage` is `"Partial"` until they submit, then `"Complete"` (the `subject` also changes from "Partial Lead - …" to "New Lead - …"). `Consent for Credit Check` is `"true"` only on the complete one. `Steps Completed` (e.g. `"2 of 4"`) shows how far they got. **Branch your workflow on `Lead Stage`**, so that alerts or texts to the applicant fire once, on `Complete`.
- Only follow up on a partial lead by phone, or by email/text where your CASL basis allows it. The applicant hasn't given the full consent on step 4 yet.

## Before launch: checklist

### Business details
`src/config/site.ts` holds every business detail. Anything left `null` stays hidden.
- [ ] Phone number. It turns on the call buttons in the header, the mobile bar and the result screen.
- [ ] Mailing address. CASL requires one in consent requests, and it builds trust for Google Ads.
- [ ] Provincial dealer registration, e.g. OMVIC #.
- [ ] Legal business name.
- [ ] Hours.
- [ ] Service area.
- [x] `hello@applyeasyauto.com` is the inbox for customers and privacy requests.

### Rates
`src/lib/finance.ts` holds `RATE_FLOOR` (5.49%, the "as low as" rate on the Rates page, the Excellent credit band and the FAQ) and the example APR for each credit band.
- [ ] If the floor changes, update `RATE_FLOOR` and the one sentence in each homepage FAQ ("What interest rate will I get?") that quotes it.
- [ ] Keep the lender carousel on the Rates page (`src/config/lenders.ts`, logos in `public/lenders/`) in sync with the lenders you actually work with. To add one, drop a logo in `public/lenders/` and add a line to that file. The French names need a check by your proofreader.
- [ ] Replace them with your lenders' real ranges.
- [ ] Every figure must stay under Canada's 35% APR criminal-rate cap. Advertising credit above it is also an offence.

### Claims to confirm are true for your process
- [ ] **"Soft credit check / won't affect your credit score"**: only if your first pull really is a soft inquiry.
- [ ] **"No SIN needed"**.
- [ ] **"No obligation", "free to apply"**.
- [ ] **"A specialist calls you back"**.
- [ ] **"We do not sell your personal information"** (privacy policy).

### Partners band
Under the homepage hero: partner logos (`src/config/partners.ts`, files in `public/partners/`) and the "600+ cars" and "15+ lenders" figures.
- [ ] Keep the two figures current. They're set in `PARTNER_STATS` in `partners.ts`.

### Real Deliveries photos
The homepage shows 44 delivery photos from easyAuto's Instagram (`src/config/deliveries.ts`, files in `public/deliveries/`). Desktop shows 12, then "Show more deliveries" adds 12 at a time; phones get all of them in a swipe row. Photos with partner signage (mycar.ca) are fine to use. The list order is deliberate, so keep neighbouring photos varied when you add more.
- [ ] The source list marks website reuse as **unconfirmed** for every photo. Confirm the customers pictured agreed to appear on the website, or swap in photos where they did.
- [ ] Don't add a delivery count until duplicates are checked.
- To swap a photo, put `{id}-480.webp`, `{id}-720.webp` and `{id}-960.webp` in `public/deliveries/` and edit its line in `deliveries.ts`.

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

- `src/components/apply/` holds the application form: `ApplicationForm.tsx` (steps, validation, saving), `Fields.tsx` (inputs) and `AddressField.tsx` (Google address search). The fields on each step and their rules are in `src/lib/application.ts`; the wording is in the dictionaries.
- `src/lib/application.ts` holds the answer options and the server-side validation schema.
- `src/components/home/` holds the homepage sections.
- `src/content/blog/` holds the blog (English only), one file per article. The blog's interface text is in `ui.ts`.
  - **To add an article:** copy an existing file, add its URLs to `slugs.ts` and add it to the list in `index.ts`.
  - **Drafts:** an article with `draft: true` can be opened at its URL to preview it (marked noindex, with a "draft preview" banner). It isn't listed on the blog or in the sitemap. Set `draft: false` to publish.
  - Three drafts are there now, as design previews: bad credit, consumer proposal or bankruptcy, and newcomers. Until one is published, the blog page shows a "first articles are on the way" message.
- `public/video/` holds the How it works videos (16:9 for desktop, 4:5 for phones, plus posters). `src/config/video.ts` turns each language's video on. French is off until its files are added: drop in `easyauto-how-it-works-fr-16x9.mp4`, `-fr-4x5.mp4` and the two `.webp` posters, then set `fr: files("fr")`.
- `docs/hyperframes-video-prompt.md` is the prompt for the How it works motion graphic.
- `COMPETITOR-ANALYSIS.md` holds the research on carloanscanada.com and 401auto.ca.
