# HyperFrames prompt: easyAuto "How it works" motion graphic

Copy everything inside the box below into ChatGPT (with HyperFrames). Upload these two files with it:
- `public/brand/easyauto-logo.png` (navy/blue logo, transparent)
- `public/brand/easyauto-logo-white.png` (white logo, transparent)

```text
Use HyperFrames to create a polished, premium 2D motion graphic for my company, easyAuto (website: applyeasyauto.com). It explains our car financing process in 5 steps. It will autoplay MUTED and LOOP on our website's "How it works" section, so it must be fully understandable with no sound: all meaning comes from on-screen text and visuals. No voiceover.

BRAND AND STYLE (match our website exactly)
- Mood: light, airy, calm, trustworthy, modern fintech. Think Stripe or Wealthsimple explainer quality: clean flat UI illustration, soft depth, smooth motion. Not cartoony, not busy, no stock footage, no 3D clutter.
- Background: a soft vertical gradient #FFFFFF to #F3F7FE to #EAF1FD, with two very soft blurred light-blue glows (#C3D6F6 and #8DB2EE at low opacity) in the top-right and left, plus a faint square grid of 1px lines every 56px in rgba(19,74,148,0.06) that fades out toward the edges.
- Colours: navy #06152E (headlines, dark panels), brand blue #134A94 (buttons, highlights), lighter blues #1F5FC4 / #4A83DE / #C3D6F6 / #E3ECFC, body text #4E5B73, success green #16924B on #E9F8EF for "approved"/check marks. Accent text uses a left-to-right gradient #134A94 to #4A83DE.
- Fonts: Plus Jakarta Sans (weights 700/800, tight letter-spacing about -0.025em) for headlines; Manrope (400/600) for body and UI text. Load both from Google Fonts.
- UI elements: white cards with 20px rounded corners, a hairline border #E3E9F2, and a large very soft shadow (0 24px 60px rgba(11,27,51,0.18)). Pill buttons in #134A94 with white text, 12px radius.
- Logo: use the uploaded easyauto-logo.png (on light) and easyauto-logo-white.png (on dark) exactly as provided. Never redraw, recolour, stretch or animate the letters of the logo; only fade/scale the whole logo.
- Car illustrations: one generic, unbranded modern compact SUV in flat illustration style, body colour #134A94 with navy #06152E details. It must not resemble any real make or model. No badges, no logos, no licence plates with text.
- People: do not use photos or realistic faces. Represent the specialist as a simple circular avatar with initials or a headset icon.
- Motion: smooth expo-out easing (cubic-bezier(0.16, 1, 0.3, 1)), 400 to 700 ms transitions, gentle 6 to 8 px floating on cards, staggered entrances (60 to 90 ms apart). No bouncy overshoot, no spinning, no flashing, no glitch effects. One idea per scene, lots of whitespace.

FORMAT
- Duration: about 38 seconds, 30 fps.
- Make the 16:9 version first: 1920x1080.
- Then a 4:5 mobile version: 1080x1350. Same scenes, re-composed vertically (headline on top, illustration below), with text large enough to read on a phone (headlines at least 64px, body at least 34px at 1080 wide).
- Keep all text inside a 6% safe margin.
- The loop must be seamless: the last 1 second fades back to the plain background so it joins cleanly with the start.
- Each scene has a step number badge (a small navy circle with a white number) plus a headline and one short subline. Keep text on screen for at least 2.5 seconds.

SCENES (English version; timings approximate)

Scene 0, 0:00 to 0:03, Intro
- The logo fades and scales up gently from 96% to 100% in the centre.
- Below it, the headline "How easyAuto works", then the subline "Car financing for every credit situation".

Scene 1, 0:03 to 0:10, Apply online
- A smartphone in a minimal white frame slides up. On its screen is a chat-style application: an assistant bubble "What are you looking to drive?", then answer chips (Car, SUV, Truck, Van). "SUV" gets tapped and turns blue. Next comes the bubble "What monthly payment feels comfortable?" with the chip "$400 to $500" tapped. A thin blue progress bar at the top fills from 10% to 100%.
- Small badges float in beside the phone: "No SIN needed" and "Won't affect your credit score" (green check).
- Headline: "1. Apply in about 2 minutes".
- Subline: "Simple questions, right from your phone".

Scene 2, 0:10 to 0:16, Your F&I specialist calls
- The phone transitions into an incoming-call card. A circular avatar with a headset icon and soft pulsing rings, with the label "Your financing specialist" and the status "Calling you…". The green answer button is pressed and the status becomes "Connected".
- Headline: "2. Your F&I specialist calls you".
- Subline: "A real person, no pressure".

Scene 3, 0:16 to 0:23, We go over the numbers together
- A white "Your budget" card. A slider moves and the payment figure counts up to "$153 bi-weekly". Directly beside it, at the SAME size and weight, "9.99% APR". Under it: "84 months · $20,000 financed". Term chips (60, 72, 84 months) highlight 84.
- A tiny label in the card corner reads "Example. OAC." Keep this label; it is a legal requirement.
- Headline: "3. We go over the numbers together".
- Subline: "Payment, rate and term, explained clearly".

Scene 4, 0:23 to 0:29, We find your best approval
- Three lender cards fan out, labelled generically "Lender A", "Lender B", "Lender C" (no real bank names or logos). Each shows a small bar for "fit". Lender B rises to the front, glows softly, and gets a green "Approved" badge with a check mark. The others fade back.
- Headline: "4. We find the approval that fits you".
- Subline: "We compare lenders so you don't have to".

Scene 5, 0:29 to 0:35, We deliver your car
- A clean, simplified flat map of Ontario and Quebec only (light blue land #E3ECFC on the background, white province borders, no other provinces labelled). Delivery routes draw as dashed blue lines to pins at Toronto, Ottawa, Montréal and Québec City, placed in their roughly correct relative positions, plus 3 or 4 unlabelled smaller pins. The generic blue SUV icon travels along a route.
- Then a quick cut to the SUV arriving in front of a simple flat-illustrated house, with a "Delivered" check badge.
- Headline: "5. We deliver your car".
- Subline: "Anywhere in Ontario and Quebec".

Scene 6, 0:35 to 0:38, Outro
- The white logo on a deep navy (#06152E) rounded panel with soft blue glows, the headline "See what you qualify for", a pill button "Check my options", and the small text "applyeasyauto.com". Hold, then fade to the plain background for the loop.

FRENCH VERSION
After the English 16:9 and 4:5 versions are approved, make identical French versions (Canadian French, for Quebec customers). Use exactly this copy. Keep the same timing; adjust layout if lines run longer.
- Intro headline: "Comment fonctionne easyAuto"
- Intro subline: "Du financement auto pour toutes les situations de crédit"
- Scene 1 chat: "Quel type de véhicule recherchez-vous?" with chips "Auto", "VUS", "Camion", "Fourgonnette". Then "Quel paiement mensuel vous convient?" with the chip "400 $ à 500 $".
- Scene 1 badges: "Aucun NAS requis" and "Aucun impact sur votre cote de crédit".
- Scene 1 headline: "1. Faites votre demande en 2 minutes environ".
- Scene 1 subline: "Quelques questions simples, sur votre téléphone".
- Scene 2 call card: "Votre conseiller en financement", status "Appel en cours…" then "Connecté".
- Scene 2 headline: "2. Votre conseiller en financement vous appelle".
- Scene 2 subline: "Une vraie personne, sans pression".
- Scene 3 card: "Votre budget", "153 $ aux deux semaines" and, at the same size, "Taux de crédit 9,99 %". Under it: "84 mois · 20 000 $ financés". Small label: "Exemple. Sous réserve d'approbation du crédit."
- Scene 3 headline: "3. On regarde les chiffres ensemble".
- Scene 3 subline: "Paiement, taux et durée, expliqués clairement".
- Scene 4 cards: "Prêteur A", "Prêteur B", "Prêteur C"; badge "Approuvé".
- Scene 4 headline: "4. On trouve l'approbation qui vous convient".
- Scene 4 subline: "On compare les prêteurs pour vous".
- Scene 5 map labels: "Toronto", "Ottawa", "Montréal", "Québec"; badge "Livré".
- Scene 5 headline: "5. On vous livre votre véhicule".
- Scene 5 subline: "Partout en Ontario et au Québec".
- Outro headline: "Découvrez ce à quoi vous êtes admissible".
- Outro button: "Voir mes options". Small text: "applyeasyauto.com".
In French, use a regular space before $ and %, a comma as the decimal separator (9,99 %) and a space as the thousands separator (20 000 $).

RULES (important)
- Do not add any other numbers, rates, approval times, percentages, guarantees, reviews, star ratings or customer counts. Never say "guaranteed approval".
- Do not show real car brands, real bank or lender names, or real people.
- Text must be spelled exactly as written above.
- Keep it elegant and minimal. When in doubt, remove elements rather than add them.

DELIVERABLES
For each of the 4 videos (EN 16:9, EN 4:5, FR 16:9, FR 4:5):
1. MP4 (H.264, yuv420p, 30 fps, no audio track), target size under 6 MB, with faststart enabled for the web.
2. WebM (VP9, no audio), target size under 5 MB.
3. Poster image (PNG or JPG): a clean frame from Scene 0 with the logo and headline fully visible.
Name the files easyauto-how-it-works-en-16x9.mp4, easyauto-how-it-works-en-4x5.mp4, easyauto-how-it-works-fr-16x9.mp4, easyauto-how-it-works-fr-4x5.mp4 (and the matching .webm and -poster files).
Also give me the HyperFrames project or source so the text can be edited later.
```
