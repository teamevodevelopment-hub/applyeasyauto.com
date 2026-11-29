import { LegalPage } from "@/components/layout/LegalPage";
import { site } from "@/config/site";
import { pageMetadata } from "@/i18n/metadata";

export const metadata = pageMetadata("en", "privacy");

// Draft written to PIPEDA and Quebec Law 25 principles. Have a lawyer review before launch.
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="Last updated November 28, 2026">
      <p>
        {site.legalName} (&quot;easyAuto&quot;, &quot;we&quot;, &quot;us&quot;) respects your privacy. This policy explains what personal
        information we collect when you use {site.domain}, why we collect it, who we share it with and the choices you have. We handle personal
        information in line with Canada&apos;s Personal Information Protection and Electronic Documents Act (PIPEDA) and, for residents of Quebec, the
        Act respecting the protection of personal information in the private sector (as amended by Law 25).
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>Contact details: your name, phone number, email address and postal code.</li>
        <li>Application details: your date of birth, the vehicle you want, your budget, income, employment, housing situation, credit situation and trade-in information.</li>
        <li>Credit information: with your consent, a credit report obtained through a soft inquiry, and a full credit check only if you choose to proceed with a lender.</li>
        <li>Technical information: your IP address, device and browser type, pages visited and how you arrived at our site, including advertising click identifiers.</li>
      </ul>
      <p>We never ask for your Social Insurance Number (SIN) to apply.</p>

      <h2>How we use it</h2>
      <ul>
        <li>To assess your application and find vehicle financing options that may suit you.</li>
        <li>To contact you by phone, text message and email about your application.</li>
        <li>To arrange the delivery of your vehicle.</li>
        <li>To verify your identity and help prevent fraud.</li>
        <li>To measure and improve our website and advertising.</li>
        <li>To send you offers and tips, only if you opt in. You can unsubscribe at any time.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>
        Our finance specialists are OMVIC-registered and work with {site.dealer.name} ({site.dealer.address}), a dealer that submits financing
        applications to lenders through Dealertrack, a credit application platform used by Canadian dealers and lenders. When you apply, your
        application is shared with {site.dealer.name} and, through Dealertrack, with the lenders it is sent to.
      </p>
      <p>
        Beyond that, we share your application only as needed to arrange financing: with other lenders and financial institutions, with dealer partners who can supply a
        vehicle that fits your approval, and with service providers who help us operate (for example hosting, customer relationship management and
        communications tools). These parties must protect your information and use it only for the purposes described here. We do not sell your
        personal information.
      </p>

      <h2>Consent</h2>
      <p>
        By submitting an application you consent to the collection, use and sharing described above. You may withdraw your consent at any time,
        subject to legal or contractual restrictions, by emailing <a href={`mailto:${site.privacyEmail}`}>{site.privacyEmail}</a>. Withdrawing consent
        may mean we can no longer help you find financing.
      </p>

      <h2>Cookies and advertising</h2>
      <p>
        We use cookies and similar technologies to keep the site working, remember your progress in the application during your visit, and measure
        the performance of our advertising (including Google Ads). You can control cookies through your browser settings.
      </p>

      <h2>Storage and security</h2>
      <p>
        Information is sent over encrypted connections and stored with safeguards appropriate to its sensitivity. Some of our service providers may
        store information outside Quebec or Canada, where it may be subject to the laws of that jurisdiction. We keep personal information only as long
        as needed for the purposes above or as required by law.
      </p>

      <h2>Your rights and our privacy officer</h2>
      <p>
        You can ask to see the personal information we hold about you, ask us to correct it, or ask questions about how we handle it. Our person in
        charge of the protection of personal information can be reached at <a href={`mailto:${site.privacyEmail}`}>{site.privacyEmail}</a>
        {site.address ? `, or by mail at ${site.address}` : ""}. If you are not satisfied with our response, you may contact the Office of the Privacy
        Commissioner of Canada or, in Quebec, the Commission d&apos;accès à l&apos;information.
      </p>

      <h2>Changes</h2>
      <p>We may update this policy from time to time. The date at the top shows when it was last changed.</p>
    </LegalPage>
  );
}
