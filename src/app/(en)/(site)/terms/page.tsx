import { LegalPage } from "@/components/layout/LegalPage";
import { site } from "@/config/site";
import { ROUTES, fmt } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { pageMetadata } from "@/i18n/metadata";
import { representativeVars } from "@/lib/finance";

export const metadata = pageMetadata("en", "terms");

// Draft terms. Have a lawyer review before launch.
export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="Last updated November 27, 2026">
      <p>
        These terms apply to your use of {site.domain}, operated by {site.legalName}. By using the site, you agree to them.
      </p>

      <h2>What we do</h2>
      <p>
        easyAuto helps you apply for vehicle financing, connects you with lenders and dealer partners, and arranges vehicle delivery in Ontario and
        Quebec. Submitting an application does not guarantee approval. All financing is subject to credit approval (OAC) and to the lender&apos;s own
        terms.
      </p>

      <h2>Estimates and examples</h2>
      <p>
        Payments, rates, loan amounts and other figures on this site, including in the payment calculator and application estimate, are examples for
        illustration only. They are not offers of credit. Your actual rate, term and payment are set by the lender and depend on your credit history,
        income, the vehicle and other factors. Taxes, licensing and other fees are extra. In Canada, no lender may charge more than 35% APR.
      </p>
      <p>{fmt(getDictionary("en").footer.representative, representativeVars("en"))}</p>

      <h2>Your information</h2>
      <p>
        You agree to provide information that is true and complete. How we collect, use and share personal information is described in our{" "}
        <a href={ROUTES.en.privacy}>privacy policy</a>.
      </p>

      <h2>Acceptable use</h2>
      <p>You agree not to misuse the site, submit applications on someone else&apos;s behalf without permission, or interfere with its operation.</p>

      <h2>Limitation of liability</h2>
      <p>
        The site is provided as is. To the extent permitted by law, easyAuto is not liable for losses arising from your use of the site or reliance on
        its general information, which is not financial advice.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms? Email <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </LegalPage>
  );
}
