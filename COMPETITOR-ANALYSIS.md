# Competitor analysis

Reviewed 2026-11-27 on desktop against the live sites:
- **carloanscanada.com**: Canada-wide online broker.
- **401auto.ca**: Ontario dealer group with financing.

**Our model:** a car-loan / financing lead site like these two, but **with no inventory on the website**. The application funnel *is* the product.

## Our brand

- **Name:** easyAuto. It's written in camelCase, with "easy" in navy and "Auto" in blue.
- **Domain:** applyeasyauto.com
- **Logo:** [brand/easyauto-logo-original.jpg](brand/easyauto-logo-original.jpg). A car-silhouette line sits over an italic geometric wordmark, with the tagline **CAR FINANCING • CAR DEALER** set in wide-spaced capitals between two rules.
- **Colours sampled from the logo:**
  - Navy `#06152E`: "easy", the roof line, the tagline.
  - Royal blue `#134A94`: "Auto", the front swoosh, the tagline dot.
  - Background: white.
  - The site still needs one bright accent for CTAs (to be decided in design).
- **Type:** the wordmark is an italic geometric sans, and the tagline is wide-tracked uppercase. Car Loans Canada uses Montserrat, so we should pick something that sets us apart for the UI and body text.
- **Assets still needed:** a vector logo (SVG/AI/EPS), a horizontal lockup without the tagline, an icon-only mark (the car silhouette) for the favicon and app icon, and a white/reversed version for dark backgrounds.

---

## A. carloanscanada.com

**What it is:** a lead-gen broker, not a lender. It matches applicants with lenders and dealers.
- "Powered by Equifax" appears under the logo.
- Claims "584,000+ Canadians".
- Bilingual (EN/FR).
- Cross-sells insurance, personal loans, mortgages and "Credit Refresh".

**Homepage (about 6,400px):**
1. Hero: "Get driving now. All credit accepted." with Get started and View inventory buttons, plus 4 pills (*No money down · No SIN to pre-qualify · No obligation · All credit accepted*)
2. How it works: 3 steps
3. Browse by make
4. "Bringing auto industry ONLINE" block
5. 4 promise cards
6. CTA band
7. Offerings: calculator, pre-approval, trade-in, insurance, personal loans, mortgage
8. 3 testimonials
9. Partner logos
10. Newsletter and footer

**Funnel (apply.carloanscanada.com):**
- One question per screen, progress bar, "2 min" badge.
- Step 1 is vehicle type (4 icon tiles). **Step 2 is date of birth**, which is early for personal data.

**Other pages:**
- About 10.5k dealer-feed vehicles.
- Vehicle pages lead with the payment ("$218 bi-weekly, 96 mo @ 6.73%").
- Calculator: payment plus affordability tabs.
- Trade-in estimate.
- Per-lender "rates" pages (RBC, CIBC, Scotia, Eden Park…), a strong SEO play.
- Only 9 province pages (no Quebec, no cities), about 565 words of generic copy each.

**Tech:**
- Very fast: about 36ms TTFB, about 150ms load, about 140KB.
- Montserrat, GTM and Google Ads, `Organization` and `Vehicle` schema.

**Problems:**
- Generic template look.
- Inventory data errors.
- **A developer note left on the live calculator page** ("Live Webflow calculator logic was not publicly readable…").
- Weak social proof: 3 testimonials, no review rating.
- Only phone and email to reach a person.

---

## B. 401auto.ca

**What it is:** a **physical dealer group plus a finance office**.
- 11 Ontario locations: Barrie, Cambridge, Hamilton, Ingersoll, Kitchener, London, Niagara, Ottawa, Peterborough, Sudbury and others.
- In business since 2011, "100% Canadian-owned".
- About 524 cars in stock, plus RV & Marine financing.
- Runs on a dealer-website platform (footer credits Trader's TAdvantage), WordPress-style.

**Top bar:** phone · "Open today 9–5" · "Various locations across Ontario" · social links.

**Nav:** About (Locations, Staff, Reviews, Careers, FAQ) · Car Loans · Our Process · Inventory · Blog · Service · Contact · RV & Marine · red **APPLY NOW** button.

**Homepage (about 7,300px):**
1. Blue gradient hero: "Get The Vehicle You Want With a Car Loan You Can Afford / From Over 50 Dealerships in Ontario", with Get Approved Now **or** Browse Inventory, over a row of cut-out cars
2. Laptop mock-up showing stats: Cars 42,000+, RV & Marine 18,000+, **Google 4.8★**
3. "How we help with auto financing" (text block plus CTA)
4. "Get support with financing a car" (text block plus CTA)
5. 4 tiles: Inventory · How much do I qualify for · Locations · Reviews
6. Inventory carousel. Every card says **"Contact Us For Price"**.
7. "Get approved for a car loan" block
8. "Car loans possible for all" with a **real photo of their lot and sign**
9. "Bad credit car loans across Ontario"
10. Wall of 16 lender logos (Scotia Dealer Advantage, CIBC, Desjardins, TD Auto, iA, Santander, DUCA, Eden Park, Iceberg, Northlake, Prefera, RBC, AutoCapital, WS Leasing…)
11. "Securing a car loan in Ontario". Its copy is **a word-for-word duplicate** of section 4.
12. Locations finder (postal code plus radius) with a Google Map
13. Footer: hours, phone, Bill S-211 report link

**Funnel (apply.401auto.ca):** a separate site.
- The header strip reads: *Compare car loans from 25+ lenders · Rates from 0% · No money down · Instant offers · **Guaranteed approvals***.
- It has a **countdown progress label** ("60 seconds from finish", then 50…).
- The question order is good: **vehicle type** (photo tiles), **monthly budget** (<$250 / $250–375 / $376–500 / $501+), **estimated credit rating** (Good 650+ / Fair / Poor / Very poor / Current bankruptcy / No credit), **employment status**, **monthly income**, and then (per their process page) contact and address.
- Each step has a reassuring micro-line under the button ("We believe everyone deserves a car they enjoy, regardless of their credit score").
- Problems:
  - Each answer needs a separate **Continue** click.
  - Leftover panels from the previous step show at the left edge, a layout glitch.

**Process (per their page):**
1. 2-minute form.
2. "Within hours" a Finance Director calls you and books a visit.
3. The lender secures the approval.

**Location pages (e.g. /locations/hamilton):** the strongest SEO asset of the three sites.
- About 900 words.
- Local stats (StatCan population, bankruptcy-filing trends).
- "Proudly serving" neighbourhood list, address and map, reviews, local FAQ.
- The title tag has a typo ("Dealership inHamilton").

**Reviews page:** real Google reviews that name staff ("Steve Kruzic sat with me to give me a lesson in credit"). Strong, human trust.

**Tech:**
- Slow: about **0.9s TTFB**, about 1.1s load on a light page, **141 requests to 39 hosts**.
- Proxima Nova, Font Awesome, WordPress/Yoast-style schema.

**Problems:**
- A dated dealer-template look: ALL-CAPS headings everywhere, big walls of centred text, stock cut-out cars, a cluttered nav.
- The homepage leans on long, repeated SEO paragraphs.
- "Contact Us For Price" on every car.
- "**Guaranteed approvals**" and "**rates from 0%**" claims sit on a bad-credit funnel. That's a trust and advertising-compliance risk.
- No instant result. You wait "within hours" for a call.

---

## C. Side by side

| | Car Loans Canada | 401 Auto | **Us (target)** |
|---|---|---|---|
| Model | Online broker, national | Dealer group, Ontario | Online broker/lead-gen, **no inventory** |
| Look | Clean but generic fintech template | Dated dealer template, ALL CAPS | Distinct, premium, human brand |
| Hero | Headline + 2 buttons + 4 pills | Headline + 2 buttons + car cut-outs | **First funnel question inside the hero** |
| Funnel order | Vehicle, then **DOB** | Vehicle, budget, credit, employment, income, then contact | Vehicle, budget, credit, employment, income, then contact last |
| Funnel UX | 1 tap per answer, progress bar | Extra "Continue" click, countdown label, layout glitch | 1 tap, countdown, save-and-resume, OTP |
| After submit | Black box | "Within hours" callback | **Instant result screen** plus book a call or chat now |
| Trust | Equifax badge, 3 testimonials | **Google 4.8★**, named-staff reviews, real lot photo, 16 lender logos | Live Google rating, video stories, real team, lender logos, "soft check" explainer |
| Local SEO | 9 thin province pages | **Strong ~900-word city pages** | Province + city pages beating 401's depth, EN/FR |
| Other SEO | **Per-lender rate pages**, blog | Blog, location pages | Both, plus credit-situation pages |
| Speed | **~150ms** | ~1.1s+, 141 requests | Match CLC (static/edge) |
| Contact | Phone, email | Phone, email, locations | Phone, **SMS/WhatsApp, live chat**, callback booking |
| Risky copy | Dev note left live | "Guaranteed approvals", "0%" | Clear, honest, compliant claims |

---

## D. What to keep from each

**From Car Loans Canada**
- Payment-first, bi-weekly framing.
- The 4 objection-killer pills under the hero (no money down, no SIN, no obligation, all credit).
- One tap per answer in the funnel.
- Per-lender rate pages for SEO.
- Bilingual, very fast.

**From 401 Auto**
- **Funnel question order** (budget, credit and employment before anything personal).
- The **countdown progress label** ("40 seconds from finish").
- A reassuring micro-line under each step.
- **Credit-situation options that include "Current bankruptcy" and "No credit"**, so bad-credit visitors feel seen.
- **Deep, genuinely local city pages** (stats, neighbourhoods, FAQ).
- **Named-staff reviews**, a Google rating in the hero area, real photos, a wall of lender logos.

---

## E. Our site without inventory: what changes

With no cars to browse, the site has to earn engagement and trust in other ways:

1. **The funnel is the hero.** The first question (vehicle type or budget) sits on the homepage, and one tap starts the application.
2. **A "What can I afford?" experience replaces inventory.** A budget slider shows an estimated loan amount and *example* vehicle classes ("~$180 bi-weekly ≈ a 2021 compact SUV"). These are illustrative only, with no listings.
3. **An instant result screen after submit:**
   - an estimated approval range and payment;
   - what happens next, with times;
   - **book a call now** (calendar), or **text/WhatsApp us**;
   - "a specialist will reach out within X minutes" (tied to real speed-to-lead).
4. **Tools carry the middle of the funnel:**
   - payment calculator;
   - affordability calculator;
   - trade-in estimate (form, or plate/VIN lookup);
   - a credit-situation guide (bankruptcy, consumer proposal, newcomer, no credit, self-employed).
5. **Trust has to work harder (no cars and no lot):**
   - live Google rating and review count;
   - video testimonials;
   - real team photos and bios;
   - lender/partner logos;
   - a plain-language "soft check, no impact on your score" explainer;
   - privacy and security reassurance;
   - licensing/registration badges where they apply.
6. **SEO carries acquisition:**
   - province + city pages (401-level depth or better);
   - credit-situation pages ("car loan after bankruptcy", "newcomer car loan", "self-employed car loan");
   - per-lender rate pages;
   - guides/blog;
   - FAQ/Review/Organization schema;
   - EN/FR with hreflang.
7. **Navigation becomes simpler:** Get approved · How it works · Calculators · Credit situations · Locations/areas · Reviews · About · Contact.

## F. Proposed homepage outline

1. Hero: headline, the 4 pills, **inline funnel step 1**, Google rating and "soft check" line
2. How it works: 3 steps with real timings
3. "What can I afford?" budget slider, then estimated loan, then example vehicle classes, then start the application
4. Credit situations we help with: 6 tiles (bad credit, no credit, bankruptcy/proposal, newcomer, self-employed, student)
5. Reviews: Google rating, named-customer stories, video
6. Lender/partner logo wall
7. Tools: calculator, affordability, trade-in
8. Areas we serve: province/city links
9. FAQ
10. Final CTA, then footer with contact, hours and legal

## G. Funnel spec (draft)

1. **Vehicle type:** Car / SUV / Truck / Minivan
2. **Budget:** monthly or bi-weekly brackets
3. **Credit situation:** Excellent / Good / Fair / Poor / Bankruptcy or proposal / No credit / Not sure
4. **Employment:** Employed / Self-employed / Retired / Student / Other
5. **Monthly income:** bracket or exact figure
6. **Time at job**, then **housing** (rent/own) and monthly payment
7. **Trade-in?** (optional)
8. **Name, email, phone**, with OTP verification
9. **Address / postal code** and **date of birth** (last)
10. **Instant result screen**, then book a call / chat

Each step has one tap where possible, a countdown progress label, a back button, a reassurance line, save-and-resume, analytics per step, EN/FR, and is mobile-first.

## H. Open questions before we build

1. ~~Brand name and logo~~ **Answered:** easyAuto, applyeasyauto.com, logo supplied. Still needed: a vector (SVG) logo file.
2. The logo says "Car Dealer". Are we a registered dealer (e.g. OMVIC in Ontario)? Do we have a physical location to show (address, map, hours, lot photos)? 401 Auto uses its lot heavily for trust.
3. Who fulfils the leads (partner dealers, our own finance team, lenders)? Where should leads go (which CRM)?
4. Which provinces at launch? Is French required at launch?
5. Do we have real reviews (Google Business profile), team photos and lender partners we can show?
6. Which licensing or registration applies to us? Have a compliance person sign off on ad claims ("all credit accepted", rates, "no money down").
7. Any stack preference, or existing hosting/domain/CMS?
