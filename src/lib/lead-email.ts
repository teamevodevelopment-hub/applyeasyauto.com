import { CREDIT_TIERS } from "./finance";

/**
 * Emails each finished application to the team (via Resend), as a stopgap until
 * a CRM takes leads from LEAD_WEBHOOK_URL. Only "complete" applications are
 * emailed: unfinished ones are saved many times as the visitor types, which
 * would flood the inbox.
 *
 * Needs RESEND_API_KEY and LEAD_EMAIL_TO. Personal details are never logged.
 */

type Payload = {
  reference: string;
  language: string;
  updatedAt: string;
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
  consent?: { marketing: boolean };
};

export const leadEmailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.LEAD_EMAIL_TO);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const money = (n: number | null) => (n === null ? null : `$${n.toLocaleString("en-CA")}`);
const duration = (t: { years: number; months: number } | null) => (t ? `${t.years} yr ${t.months} mo` : null);
const humanize = (id: string | null) => (id ? id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, " ") : null);
const credit = (id: string | null) => {
  const tier = CREDIT_TIERS.find((t) => t.id === id);
  return tier ? `${tier.label} (${tier.range})` : humanize(id);
};
const verified = (v: boolean | null) => (v === null ? null : v ? "Yes (code entered)" : "No");

function sections(p: Payload): [string, [string, string | null][]][] {
  const a = p.address;
  return [
    ["Applicant", [
      ["Name", [p.applicant.firstName, p.applicant.lastName].filter(Boolean).join(" ") || null],
      ["Phone", p.applicant.phone],
      ["Phone verified", verified(p.applicant.phoneVerified)],
      ["Email", p.applicant.email],
      ["Date of birth", p.applicant.dateOfBirth],
      ["Call back in", p.language === "fr" ? "French" : "English"],
    ]],
    ["Looking for", [
      ["Vehicle", humanize(p.request.vehicle)],
      ["Monthly budget", money(p.request.monthlyBudget)],
      ["Credit (self-rated)", credit(p.profile.credit)],
      ["Estimate shown", p.estimate && `${money(p.estimate.low)}–${money(p.estimate.high)}/mo · ${p.estimate.assumedApr}% APR · ${p.estimate.months} months`],
    ]],
    ["Address", [
      ["Street", [a.unit, a.street].filter(Boolean).join(" - ") || null],
      ["City", [a.city, a.province].filter(Boolean).join(", ") || null],
      ["Postal code", a.postalCode],
      ["Housing", humanize(p.profile.housing)],
      ["Housing cost", p.profile.monthlyHousingCost === null ? null : `${money(p.profile.monthlyHousingCost)}/mo`],
      ["Time at address", duration(p.profile.timeAtAddress)],
    ]],
    ["Income", [
      ["Employment", humanize(p.profile.employment)],
      ["Employer", p.profile.employer],
      ["Job title", p.profile.jobTitle],
      ["Time with income", duration(p.profile.timeWithIncome)],
      ["Monthly income", p.profile.monthlyIncome === null ? null : `${money(p.profile.monthlyIncome)}/mo`],
    ]],
    ["Other", [
      ["Marketing consent", p.consent ? (p.consent.marketing ? "Yes" : "No") : null],
      ["Source", Object.entries(p.attribution).map(([k, v]) => `${k}=${v}`).join(", ") || "Direct / unknown"],
      ["Submitted", new Date(p.updatedAt).toLocaleString("en-CA", { timeZone: "America/Toronto" }) + " (Toronto)"],
    ]],
  ];
}

function render(p: Payload) {
  const all = sections(p).map(([title, rows]) => [title, rows.filter((r): r is [string, string] => Boolean(r[1]))] as const);
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111;max-width:600px">
<h2 style="margin:0 0 4px">New application ${esc(p.reference)}</h2>
<p style="margin:0 0 16px;color:#555">Submitted on applyeasyauto.com</p>
${all
  .map(
    ([title, rows]) => `<h3 style="margin:20px 0 6px;font-size:15px">${esc(title)}</h3>
<table cellpadding="6" style="border-collapse:collapse;width:100%">${rows
      .map(([k, v]) => `<tr><td style="border-bottom:1px solid #eee;color:#555;width:40%">${esc(k)}</td><td style="border-bottom:1px solid #eee">${esc(v)}</td></tr>`)
      .join("")}</table>`,
  )
  .join("\n")}
</div>`;
  const text = [`New application ${p.reference}`, ...all.flatMap(([title, rows]) => ["", title.toUpperCase(), ...rows.map(([k, v]) => `${k}: ${v}`)])].join("\n");
  return { html, text };
}

export async function sendLeadEmail(p: Payload) {
  if (!leadEmailEnabled()) return;
  const name = [p.applicant.firstName, p.applicant.lastName].filter(Boolean).join(" ");
  const { html, text } = render(p);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.LEAD_EMAIL_FROM || "easyAuto Applications <leads@applyeasyauto.com>",
        to: process.env.LEAD_EMAIL_TO!.split(",").map((s) => s.trim()).filter(Boolean),
        reply_to: p.applicant.email ?? undefined,
        subject: `New application ${p.reference}: ${name}${p.language === "fr" ? " (FR)" : ""}`,
        html,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[leads] email failed with ${res.status} for ${p.reference}`);
  } catch {
    console.error(`[leads] email service unreachable for ${p.reference}`);
  }
}
