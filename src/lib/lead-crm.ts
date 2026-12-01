import { site } from "@/config/site";
import { leadSource } from "./lead-source";
import { CREDIT_TIERS } from "./finance";
import { phoneDigits } from "./application";

/**
 * Turns an application into the JSON your CRM (LeadConnector / GoHighLevel)
 * webhook expects: flat "Title Case" fields plus an ADF XML summary, matching
 * the format the CRM workflow was built on.
 *
 * Sent once per applicant: "Complete" when they submit, or "Partial" when they gave a
 * phone number and left without submitting (see app/api/leads/route.ts). Both carry the
 * same "Lead ID", so a visitor who leaves and later submits updates one lead.
 */

export type LeadPayload = {
  reference: string;
  stage: "partial" | "complete";
  stepsCompleted: number;
  updatedAt: string;
  language: string;
  applicant: { firstName: string | null; lastName: string | null; email: string | null; phone: string | null; phoneVerified: boolean | null; dateOfBirth: string | null };
  address: { street: string | null; unit: string | null; city: string | null; province: string | null; postalCode: string | null };
  request: { vehicle: string | null; monthlyBudget: number | null };
  profile: {
    credit: string | null;
    housing: string | null;
    monthlyHousingCost: number | null;
    timeAtAddress: { years: number; months: number } | null;
    employment: string | null;
    employer: string | null;
    jobTitle: string | null;
    timeWithIncome: { years: number; months: number } | null;
    monthlyIncome: number | null;
  };
  attribution: Record<string, string>;
  estimate: { low: number; high: number; assumedApr: number; months: number } | null;
  client: { ip: string | null; userAgent: string | null };
  consent?: { contactAndCreditCheck: boolean; marketing: boolean };
};

const PROVINCES: Record<string, string> = {
  ON: "Ontario", QC: "Quebec", AB: "Alberta", BC: "British Columbia", MB: "Manitoba", NB: "New Brunswick", NL: "Newfoundland and Labrador",
  NS: "Nova Scotia", PE: "Prince Edward Island", SK: "Saskatchewan", NT: "Northwest Territories", NU: "Nunavut", YT: "Yukon",
};
/** Employment answer → [EmploymentStatus, IncomeSource]. */
const EMPLOYMENT: Record<string, [string, string]> = {
  "full-time": ["employed", "Employed (full-time / part-time)"],
  "part-time": ["employed", "Employed (full-time / part-time)"],
  "self-employed": ["self-employed", "Self-employed"],
  gig: ["self-employed", "Gig or contract work"],
  retired: ["retired", "Retired or pension"],
  benefits: ["benefits", "Disability or other benefits"],
  student: ["student", "Student"],
  other: ["other", "Other"],
};
const HOUSING: Record<string, string> = { rent: "Rent", own: "Own", family: "Live with family", other: "Other" };

const str = (v: string | number | boolean | null | undefined) => (v === null || v === undefined ? "" : String(v));
const span = (t: { years: number; months: number } | null) => (t ? `${t.years} years ${t.months} months` : "");
const xml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

export function toLeadConnector(p: LeadPayload) {
  const a = p.applicant;
  const complete = p.stage === "complete";
  const at = p.attribution;
  const [employmentStatus, incomeSource] = (p.profile.employment && EMPLOYMENT[p.profile.employment]) || ["", ""];
  const tier = CREDIT_TIERS.find((t) => t.id === p.profile.credit);
  const credit = tier ? `${tier.label} (${tier.range})` : str(p.profile.credit);
  const phone = a.phone ? phoneDigits(a.phone) : "";
  const consent = str(complete && p.consent?.contactAndCreditCheck === true);
  const street = [p.address.street, p.address.unit && `Unit ${p.address.unit}`].filter(Boolean).join(", ");
  const applyPath = p.language === "fr" ? "/fr/demande" : "/apply";
  const landing = site.url + (at.landingPage || applyPath);
  const estimate = p.estimate ? `$${p.estimate.low}-$${p.estimate.high} at ${p.estimate.assumedApr}% over ${p.estimate.months} months` : "";
  const name = [a.firstName, a.lastName].filter(Boolean).join(" ") || "Unknown";

  const src = leadSource(at, p.client.userAgent);
  const notes = [
    src.summary, // e.g. "Source=Google Ads · Keyword=… · Campaign=… · Device=Android", first so it shows at a glance
    `LeadStage=${complete ? "Complete" : "Partial"}`,
    `StepsCompleted=${p.stepsCompleted} of 4`,
    `MonthlyBudget=${str(p.request.monthlyBudget)}`,
    `VehicleType=${str(p.request.vehicle)}`,
    `CreditRating=${credit}`,
    `DateOfBirth=${str(a.dateOfBirth)}`,
    `AuthorizedCredit=${consent}`,
    `IncomeTime=${span(p.profile.timeWithIncome)}`,
    `EmploymentStatus=${employmentStatus}`,
    `IncomeSource=${incomeSource}`,
    `JobTitle=${str(p.profile.jobTitle)}`,
    `CompanyName=${str(p.profile.employer)}`,
    `MonthlyIncome=${str(p.profile.monthlyIncome)}`,
    `ResidenceTime=${span(p.profile.timeAtAddress)}`,
    `RentOrOwn=${str(p.profile.housing && HOUSING[p.profile.housing])}`,
    `MonthlyHomePayment=${str(p.profile.monthlyHousingCost)}`,
    `DesiredVehicle=${str(p.request.vehicle)}`,
    `Estimate=${estimate}`,
    `Language=${p.language === "fr" ? "French" : "English"}`,
    `PhoneVerified=${str(a.phoneVerified)}`,
    `MarketingConsent=${str(p.consent?.marketing ?? "")}`,
    `Agreed=${consent}`,
    `Reference=${p.reference}`,
    `Referrer=${str(src.referrer)}`,
    `ClickID=${str(src.clickId)}`,
    `IPAddress=${str(p.client.ip)}`,
    `FBCLID=${str(at.fbclid)}`,
    `UserAgent=${str(p.client.userAgent)}`,
  ].join("\n");

  const adf = `<?xml version="1.0"?>
<?ADF version="1.0"?>
<adf>
    <prospect>
        <id>${xml(p.reference)}</id>
        <requestdate>${xml(p.updatedAt)}</requestdate>
        <vehicle>
            <year></year>
            <make></make>
            <model></model>
        </vehicle>
        <customer>
            <contact>
                <name part="first" type="individual">${xml(str(a.firstName))}</name>
                <name part="last" type="individual">${xml(str(a.lastName))}</name>
                <email>${xml(str(a.email))}</email>
                <phone time="nopreference" type="voice">${xml(phone)}</phone>
                <address type="home">
                    <street line="1">${xml(street)}</street>
                    <city>${xml(str(p.address.city))}</city>
                    <regioncode>${xml(str(p.address.province))}</regioncode>
                    <postalcode>${xml(str(p.address.postalCode))}</postalcode>
                    <country>CA</country>
                </address>
            </contact>
            <comments>
${xml(notes)}
            </comments>
        </customer>
        <vendor>
            <vendorname>EasyAuto</vendorname>
        </vendor>
        <provider>
            <name>EasyAuto Website</name>
            <service>Consumer Car Leads</service>
            <url>${xml(landing)}</url>
        </provider>
    </prospect>
</adf>
`;

  return {
    subject: `${complete ? "New Lead" : "Partial Lead"} - ${name}`,
    "ADF Lead Summary": adf,
    "Lead ID": p.reference,
    "Lead Stage": complete ? "Complete" : "Partial",
    "Steps Completed": `${p.stepsCompleted} of 4`,
    "First Name": str(a.firstName),
    "Last Name": str(a.lastName),
    Phone: phone,
    "Phone Verified": str(a.phoneVerified),
    Email: str(a.email),
    Language: p.language === "fr" ? "French" : "English",
    "Lead Provider": "EasyAuto Website",
    "Contact Source": "EasyAuto Website",
    "Lead Type": "Auto Lead",
    "Business Name": "EasyAuto",
    "Consent for Credit Check": consent,
    "Marketing Consent": str(p.consent?.marketing ?? ""),
    "Date Of Birth": str(a.dateOfBirth),
    "Time at Current Address": span(p.profile.timeAtAddress),
    "Residence Type": str(p.profile.housing && HOUSING[p.profile.housing]),
    "Monthly Housing Payment": str(p.profile.monthlyHousingCost),
    "Employer Name": str(p.profile.employer),
    "Employment Status": employmentStatus,
    "Income Source": incomeSource,
    "Job Title": str(p.profile.jobTitle),
    "Time With Employer": span(p.profile.timeWithIncome),
    "Monthly Income": str(p.profile.monthlyIncome),
    "Target Budget": str(p.request.monthlyBudget),
    "Credit Rating": credit,
    Estimate: estimate,
    Notes: notes,
    "Street Address": street,
    City: str(p.address.city),
    Country: "CA",
    "Postal Code": str(p.address.postalCode),
    "Province Code": str(p.address.province),
    "Province Name": str(p.address.province && PROVINCES[p.address.province]),
    "VOI Body Style": str(p.request.vehicle),
    "User Agent": str(p.client.userAgent),
    "UTM Source": str(at.utm_source),
    "UTM Medium": str(at.utm_medium),
    "UTM Campaign": str(at.utm_campaign),
    "UTM Term": str(at.utm_term),
    "UTM Content": str(at.utm_content),
    GCLID: str(at.gclid),
    GBRAID: str(at.gbraid),
    WBRAID: str(at.wbraid),
    FBCLID: str(at.fbclid),
    "Landing Page URL": landing,
    "Lead Origin URL": landing,
    "Referrer URL": str(at.referrer),
    "Submitted At": p.updatedAt,
  };
}
