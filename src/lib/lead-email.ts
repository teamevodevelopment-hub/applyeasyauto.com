import { formatPhone } from "./application";
import { CREDIT_TIERS } from "./finance";
import { leadSource } from "./lead-source";

/**
 * Emails applications to the team (via Resend), alongside the CRM webhook:
 * - "Partial lead, call now": once per applicant, the moment they enter a phone
 *   number (the form asks for it with `notify`), so someone who stops partway
 *   can still be called. Unfinished applications are saved many times as the
 *   visitor types, so only that one request is emailed.
 * - "New application": every finished application.
 *
 * Needs RESEND_API_KEY and LEAD_EMAIL_TO. Personal details are never logged.
 *
 * The HTML is table-based with inline styles on purpose: email clients
 * (Outlook especially) ignore most modern CSS.
 */

type Payload = {
  reference: string;
  stage?: "partial" | "complete";
  stepsCompleted?: number;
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
  client?: { userAgent: string | null };
  estimate: { low: number; high: number; assumedApr: number; months: number } | null;
  consent?: { marketing: boolean };
};

export const leadEmailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.LEAD_EMAIL_TO);

/* Brand colours, from src/app/globals.css. */
const C = {
  navy: "#0a1d3d",
  brand: "#134a94",
  brandSoft: "#e3ecfc",
  brandFaint: "#f3f7fe",
  ink: "#0b1b33",
  body: "#4e5b73",
  muted: "#7f8ba1",
  line: "#e3e9f2",
  surface: "#eef2f8",
  green: "#127a3e",
  greenSoft: "#e9f8ef",
  amber: "#8a5a00",
  amberSoft: "#fdf3dc",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const LOGO = "https://www.applyeasyauto.com/brand/easyauto-logo-white.png";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const money = (n: number | null) => (n === null ? null : `$${n.toLocaleString("en-CA")}`);
const duration = (t: { years: number; months: number } | null) => {
  if (!t) return null;
  const parts = [t.years && `${t.years} yr`, t.months && `${t.months} mo`].filter(Boolean);
  return parts.length ? parts.join(" ") : "Under a month";
};
const humanize = (id: string | null) => (id ? id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, " ") : null);
const VEHICLES: Record<string, string> = { car: "Car", suv: "SUV", truck: "Truck", van: "Van", unsure: "Not sure yet" };
const HOUSING: Record<string, string> = { rent: "Rents", own: "Owns", family: "Lives with family", other: "Other" };
const EMPLOYMENT: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  "self-employed": "Self-employed",
  gig: "Gig / contract",
  retired: "Retired",
  benefits: "Benefits / pension",
  student: "Student",
  other: "Other",
};
const label = (map: Record<string, string>, id: string | null) => (id ? (map[id] ?? humanize(id)) : null);
const credit = (id: string | null) => {
  const tier = CREDIT_TIERS.find((t) => t.id === id);
  return tier ? { name: tier.label, range: tier.range } : id ? { name: humanize(id)!, range: "" } : null;
};
const age = (dob: string | null) => {
  if (!dob) return null;
  const d = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) a--;
  return a;
};
const submittedAt = (iso: string) =>
  new Date(iso).toLocaleString("en-CA", { timeZone: "America/Toronto", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " ET";

/* ---------- building blocks ---------- */

const pill = (text: string, fg: string, bg: string) =>
  `<span style="display:inline-block;padding:4px 10px;margin:0 6px 6px 0;border-radius:999px;background:${bg};color:${fg};font-size:12px;font-weight:700;line-height:16px;white-space:nowrap">${esc(text)}</span>`;

const button = (href: string, text: string, primary: boolean) =>
  `<a href="${esc(href)}" style="display:inline-block;padding:12px 20px;margin:0 8px 8px 0;border-radius:10px;font-size:14px;font-weight:700;text-decoration:none;${
    primary ? `background:${C.brand};color:#ffffff;` : `background:#ffffff;color:${C.brand};border:1px solid ${C.brandSoft};`
  }">${esc(text)}</a>`;

const stat = (title: string, value: string | null, sub: string) =>
  `<td width="33%" valign="top" style="padding:0 4px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.brandFaint};border-radius:12px"><tr><td style="padding:14px 14px 12px">
    <div style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${C.muted}">${esc(title)}</div>
    <div class="stat-value" style="font-size:20px;font-weight:800;color:${C.ink};padding-top:4px">${esc(value ?? "—")}</div>
    <div style="font-size:12px;color:${C.body};padding-top:2px">${esc(sub).replace(/\S+/g, (w) => `<span style="white-space:nowrap">${w}</span>`)}</div>
  </td></tr></table></td>`;

const section = (title: string, rows: [string, string | null][]) => {
  const shown = rows.filter((r): r is [string, string] => Boolean(r[1]));
  if (!shown.length) return "";
  return `<tr><td class="pad" style="padding:24px 28px 0">
  <div style="font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${C.brand};padding-bottom:8px">${esc(title)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${shown
    .map(
      ([k, v], i) =>
        `<tr><td width="42%" valign="top" style="padding:9px 0;${i ? `border-top:1px solid ${C.line};` : ""}font-size:14px;color:${C.muted}">${esc(k)}</td><td valign="top" style="padding:9px 0;${i ? `border-top:1px solid ${C.line};` : ""}font-size:14px;color:${C.ink};font-weight:600">${esc(v)}</td></tr>`,
    )
    .join("")}</table></td></tr>`;
};

/* ---------- the email ---------- */

export function renderLeadEmail(p: Payload) {
  const a = p.applicant;
  const partial = p.stage === "partial";
  const name = [a.firstName, a.lastName].filter(Boolean).join(" ") || "New applicant";
  const phone = a.phone ? formatPhone(a.phone) : null;
  const fr = p.language === "fr";
  const cr = credit(p.profile.credit);
  const years = age(a.dateOfBirth);
  const vehicle = label(VEHICLES, p.request.vehicle);
  const place = [p.address.city, p.address.province].filter(Boolean).join(", ");
  const src = leadSource(p.attribution, p.client?.userAgent);

  const pills = [
    a.phoneVerified === true && pill("✓ Phone verified", C.green, C.greenSoft),
    a.phoneVerified === false && pill("Phone not verified", C.amber, C.amberSoft),
    pill(fr ? "Call back in French" : "English", fr ? C.amber : C.brand, fr ? C.amberSoft : C.brandSoft),
    vehicle && pill(vehicle, C.brand, C.brandSoft),
    place && pill(place, C.brand, C.brandSoft),
  ].filter(Boolean);

  const buttons = [
    phone && a.phone && button(`tel:+1${a.phone.replace(/\D/g, "").slice(-10)}`, `Call ${phone}`, true),
    a.email && button(`mailto:${a.email}?subject=${encodeURIComponent("Your easyAuto application " + p.reference)}`, "Email applicant", false),
  ].filter(Boolean);

  const estimate = p.estimate
    ? `<tr><td style="padding:16px 24px 0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px dashed ${C.brandSoft};border-radius:12px"><tr><td style="padding:12px 16px;font-size:13px;color:${C.body}">
    Estimate shown to applicant: <strong style="color:${C.ink}">${esc(money(p.estimate.low)!)} – ${esc(money(p.estimate.high)!)}</strong> loan at ${p.estimate.assumedApr}% APR over ${p.estimate.months} months
  </td></tr></table></td></tr>`
    : "";

  const preheader = [phone, vehicle && `${vehicle}`, p.request.monthlyBudget && `${money(p.request.monthlyBudget)}/mo budget`, cr && `${cr.name} credit`].filter(Boolean).join(" · ");

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${partial ? "Partial lead" : "New application"} ${esc(p.reference)}</title>
<style>@media (max-width:480px){.pad{padding-left:18px!important;padding-right:18px!important}.stat-value{font-size:16px!important}}</style></head>
<body style="margin:0;padding:0;background:${C.surface};font-family:${FONT};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.surface}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${C.line}">

  <!-- header -->
  <tr><td class="pad" style="background:${C.navy};padding:22px 28px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td valign="middle"><img src="${LOGO}" width="128" alt="easyAuto" style="display:block;width:128px;height:auto;border:0;color:#ffffff;font-size:20px;font-weight:800"></td>
      <td valign="middle" align="right" style="font-size:12px;color:#c3d6f6;font-weight:600">${partial ? "Partial lead" : "New application"}<br><span style="color:#ffffff;font-size:15px;font-weight:800;letter-spacing:.04em">${esc(p.reference)}</span></td>
    </tr></table>
  </td></tr>

  ${
    partial
      ? `<!-- partial notice -->
  <tr><td class="pad" style="padding:20px 28px 0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.amberSoft};border-radius:12px"><tr><td style="padding:14px 16px;font-size:14px;line-height:20px;color:${C.amber}">
      <strong>Still applying, call now.</strong> They've entered their contact details but haven't finished the application yet. A quick call often saves it. You'll get the full application in a second email if they finish.
    </td></tr></table>
  </td></tr>`
      : ""
  }

  <!-- applicant -->
  <tr><td class="pad" style="padding:26px 28px 4px">
    <div style="font-size:26px;line-height:32px;font-weight:800;color:${C.ink}">${esc(name)}</div>
    <div style="font-size:14px;color:${C.body};padding:4px 0 14px">${esc([years !== null && `${years} years old`, submittedAt(p.updatedAt)].filter(Boolean).join(" · "))}</div>
    <div>${pills.join("")}</div>
    ${buttons.length ? `<div style="padding-top:10px">${buttons.join("")}</div>` : ""}
  </td></tr>

  <!-- key numbers -->
  <tr><td style="padding:16px 24px 0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      ${stat("Budget", p.request.monthlyBudget === null ? null : `${money(p.request.monthlyBudget)}/mo`, vehicle ?? "Vehicle not chosen")}
      ${stat("Income", p.profile.monthlyIncome === null ? null : `${money(p.profile.monthlyIncome)}/mo`, label(EMPLOYMENT, p.profile.employment) ?? "—")}
      ${stat("Credit", cr?.name ?? null, cr?.range ? `Score ${cr.range}` : "Self-rated")}
    </tr></table>
  </td></tr>
  ${estimate}

  ${section("Contact", [
    ["Phone", phone],
    ["Email", a.email],
    ["Date of birth", a.dateOfBirth && years !== null ? `${a.dateOfBirth} (${years})` : a.dateOfBirth],
    ["Language", fr ? "French" : "English"],
  ])}
  ${section("Home", [
    ["Address", [p.address.unit && `Unit ${p.address.unit}`, p.address.street].filter(Boolean).join(", ") || null],
    ["City", place || null],
    ["Postal code", p.address.postalCode],
    ["Housing", label(HOUSING, p.profile.housing)],
    ["Housing cost", p.profile.monthlyHousingCost === null ? null : `${money(p.profile.monthlyHousingCost)}/mo`],
    ["Time at address", duration(p.profile.timeAtAddress)],
  ])}
  ${section("Work & income", [
    ["Employment", label(EMPLOYMENT, p.profile.employment)],
    ["Employer", p.profile.employer],
    ["Job title", p.profile.jobTitle],
    ["Time there", duration(p.profile.timeWithIncome)],
    ["Monthly income", p.profile.monthlyIncome === null ? null : money(p.profile.monthlyIncome)],
  ])}
  ${section("Where they came from", [
    ["Source", src.source],
    ["Keyword", src.keyword],
    ["Campaign", src.campaign],
    ["Ad", src.ad],
    ["Device", src.device],
    ["Referrer", src.referrer],
    ["Click ID", src.clickId],
    ["Marketing consent", p.consent ? (p.consent.marketing ? "Yes" : "No") : null],
  ])}

  <!-- footer -->
  <tr><td class="pad" style="padding:28px 28px 26px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}"><tr><td style="padding-top:16px;font-size:12px;line-height:18px;color:${C.muted}">
      ${partial ? "Started" : "Submitted"} on <a href="https://www.applyeasyauto.com" style="color:${C.brand};text-decoration:none;font-weight:600">applyeasyauto.com</a>. Replying to this email writes to the applicant.<br>
      This email contains personal and financial information. Please don't forward it outside the team.
    </td></tr></table>
  </td></tr>

</table>
</td></tr></table>
</body></html>`;

  const text = [
    partial ? `Partial lead ${p.reference}: ${name} (still applying, call now)` : `New application ${p.reference}: ${name}`,
    preheader,
    "",
    `Phone: ${phone ?? "—"}${a.phoneVerified === true ? " (verified)" : a.phoneVerified === false ? " (not verified)" : ""}`,
    `Email: ${a.email ?? "—"}`,
    `Date of birth: ${a.dateOfBirth ?? "—"}`,
    `Language: ${fr ? "French" : "English"}`,
    "",
    `Vehicle: ${vehicle ?? "—"}`,
    `Budget: ${money(p.request.monthlyBudget) ?? "—"}/mo`,
    `Credit: ${cr ? `${cr.name} ${cr.range}` : "—"}`,
    "",
    `Address: ${[p.address.unit, p.address.street, place, p.address.postalCode].filter(Boolean).join(", ")}`,
    `Housing: ${label(HOUSING, p.profile.housing) ?? "—"}, ${money(p.profile.monthlyHousingCost) ?? "—"}/mo, ${duration(p.profile.timeAtAddress) ?? "—"}`,
    "",
    `Employment: ${[label(EMPLOYMENT, p.profile.employment), p.profile.jobTitle, p.profile.employer].filter(Boolean).join(", ")}`,
    `Time there: ${duration(p.profile.timeWithIncome) ?? "—"}`,
    `Monthly income: ${money(p.profile.monthlyIncome) ?? "—"}`,
    "",
    `Source: ${src.summary}`,
    `${partial ? "Started" : "Submitted"}: ${submittedAt(p.updatedAt)}`,
  ].join("\n");

  return { html, text, name, partial };
}

export async function sendLeadEmail(p: Payload) {
  if (!leadEmailEnabled()) return;
  const { html, text, name, partial } = renderLeadEmail(p);
  const extras = [p.request.vehicle && label(VEHICLES, p.request.vehicle), p.request.monthlyBudget && `${money(p.request.monthlyBudget)}/mo`].filter(Boolean).join(", ");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.LEAD_EMAIL_FROM || "easyAuto Applications <leads@applyeasyauto.com>",
        to: process.env.LEAD_EMAIL_TO!.split(",").map((s) => s.trim()).filter(Boolean),
        reply_to: p.applicant.email ?? undefined,
        subject: `${partial ? "⏳ Partial lead, call now" : "🚗 New application"}: ${name}${extras ? ` · ${extras}` : ""}${p.language === "fr" ? " · FR" : ""} [${p.reference}]`,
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
