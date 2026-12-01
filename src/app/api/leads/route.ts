import { draftSchema, leadRequestSchema, leadSchema, phoneDigits, type Draft } from "@/lib/application";
import { estimateForMonthly } from "@/lib/finance";
import { toLeadConnector, type LeadPayload } from "@/lib/lead-crm";
import { leadEmailEnabled, sendLeadEmail } from "@/lib/lead-email";
import { phoneCheckEnabled, readToken } from "@/lib/phone-verify";

/**
 * Receives applications, including unfinished ones.
 *
 * The CRM webhook (LEAD_WEBHOOK_URL, in the CRM's format, see lead-crm.ts) starts an
 * automation for every lead it receives (a new opportunity and a text to the applicant),
 * so each applicant reaches it once:
 * - "complete": the submitted application;
 * - "partial" with `final`: the visitor gave a phone number and left without submitting.
 * Other partial calls never reach the CRM. With `notify` (sent once, when the phone is
 * entered) the team gets a "Partial lead, call now" email instead.
 * A partial application is only used once it has a valid email or phone.
 * Personal details are never written to logs.
 *
 * When the text-code check is on (Twilio set up), a finished application needs
 * proof the phone was checked. `phoneVerified` tells the CRM the result:
 * true (code entered), false (not yet, or texts were unavailable), null (check is off).
 */

// Partial-lead emails and partial leads to the CRM can be requested by anyone who reaches
// the form, so cap them per visitor and per server instance (best effort, in memory), to
// keep bots from flooding the inbox or the CRM. Real applicants trigger one of each.
function limiter(perIp: number, perInstance: number, windowMs = 60 * 60 * 1000) {
  const byIp = new Map<string, number[]>();
  let all: number[] = [];
  return (ip: string) => {
    const now = Date.now();
    const fresh = (list: number[]) => list.filter((t) => now - t < windowMs);
    all = fresh(all);
    const mine = fresh(byIp.get(ip) ?? []);
    if (mine.length >= perIp || all.length >= perInstance) return false;
    mine.push(now);
    all.push(now);
    byIp.set(ip, mine);
    if (byIp.size > 5000) byIp.clear(); // keep memory bounded
    return true;
  };
}
const allowPartialEmail = limiter(3, 60);
const allowPartialLead = limiter(3, 60);

const referenceFor = (leadId: string) => "EA-" + leadId.replace(/-/g, "").slice(0, 6).toUpperCase();

/** true = code entered, false = not checked (or texts were down), null = the check is off. */
function phoneVerified(d: Draft, leadId: string): boolean | null {
  if (!phoneCheckEnabled()) return null;
  return d.phone ? readToken(d.phoneToken, leadId, phoneDigits(d.phone)) === "verified" : false;
}

function payloadFor(d: Draft, meta: { leadId: string; stage: "partial" | "complete"; step: number; request: Request }) {
  const estimate = d.budget && d.credit ? estimateForMonthly(d.budget, d.credit) : null;
  return {
    leadId: meta.leadId,
    reference: referenceFor(meta.leadId),
    stage: meta.stage, // "partial" = left midway (so far), "complete" = submitted
    stepsCompleted: meta.step, // 0–4
    updatedAt: new Date().toISOString(),
    source: "applyeasyauto.com",
    language: d.locale, // "fr" means the specialist should call back in French
    applicant: {
      firstName: d.firstName ?? null,
      lastName: d.lastName ?? null,
      email: d.email ?? null,
      phone: d.phone ?? null,
      phoneVerified: phoneVerified(d, meta.leadId),
      dateOfBirth: d.dateOfBirth ?? null,
    },
    address: {
      street: d.street ?? null,
      unit: d.unit || null,
      city: d.city ?? null,
      province: d.province ?? null,
      postalCode: d.postalCode ? d.postalCode.toUpperCase().replace(/\s/g, "").replace(/^(.{3})/, "$1 ") : null,
      googlePlaceId: d.placeId || null,
    },
    request: { vehicle: d.vehicle ?? null, monthlyBudget: d.budget ?? null },
    profile: {
      credit: d.credit ?? null,
      housing: d.housing ?? null,
      monthlyHousingCost: d.housingCost ?? null,
      timeAtAddress: d.residenceYears !== undefined || d.residenceMonths !== undefined ? { years: d.residenceYears ?? 0, months: d.residenceMonths ?? 0 } : null,
      employment: d.employment ?? null,
      employer: d.employer || null,
      jobTitle: d.jobTitle || null,
      timeWithIncome: d.employmentYears !== undefined || d.employmentMonths !== undefined ? { years: d.employmentYears ?? 0, months: d.employmentMonths ?? 0 } : null,
      monthlyIncome: d.income ?? null,
    },
    attribution: d.attribution ?? {},
    estimate: estimate && { low: estimate.low, high: estimate.high, assumedApr: estimate.apr, months: estimate.months },
    client: {
      ip: meta.request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      userAgent: meta.request.headers.get("user-agent")?.slice(0, 300) ?? null,
    },
  };
}

async function forward(payload: LeadPayload, reference: string, stage: string) {
  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (!webhook) {
    if (stage === "complete" && !leadEmailEnabled()) console.warn(`[leads] ${reference} received but LEAD_WEBHOOK_URL is not set, so it was not delivered anywhere.`);
    return;
  }
  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(toLeadConnector(payload)),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[leads] webhook returned ${res.status} for ${reference} (${stage})`);
  } catch {
    console.error(`[leads] webhook unreachable for ${reference} (${stage})`);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const envelope = leadRequestSchema.safeParse(body);
  if (!envelope.success) return Response.json({ ok: false, error: "Invalid request" }, { status: 400 });
  const { leadId, stage, step, notify, final, data } = envelope.data;
  const reference = referenceFor(leadId);

  if (stage === "partial") {
    const parsedDraft = draftSchema.safeParse(data);
    if (!parsedDraft.success) return Response.json({ ok: false, error: "Invalid request" }, { status: 400 });
    const draft = parsedDraft.data;
    const hasContact = Boolean(draft.email || draft.phone); // only valid values survive draftSchema
    if (!draft.company && hasContact && (notify || final)) {
      const payload = payloadFor(draft, { leadId, stage, step, request });
      const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
      // The team's email, once, when the phone number is entered.
      const email = notify && draft.phone && leadEmailEnabled() && allowPartialEmail(ip) ? sendLeadEmail(payload) : null;
      // The CRM, once, when they left without submitting.
      const crm = final && allowPartialLead(ip) ? forward(payload, reference, stage) : null;
      await Promise.all([email, crm]);
    }
    return Response.json({ ok: true, reference });
  }

  const parsed = leadSchema.safeParse(data);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return Response.json({ ok: false, error: "Some answers need another look", fields }, { status: 422 });
  }
  const lead = parsed.data;
  if (lead.company) return Response.json({ ok: true, reference, estimate: null }); // bot: pretend success, store nothing
  // With the text-code check on, the phone must have been checked (or texts were down).
  if (phoneCheckEnabled() && !readToken(lead.phoneToken, leadId, phoneDigits(lead.phone))) {
    return Response.json({ ok: false, error: "Phone not verified", fields: { phone: "verify" } }, { status: 422 });
  }

  const payload = {
    ...payloadFor(lead, { leadId, stage, step: 4, request }),
    consent: {
      contactAndCreditCheck: true,
      marketing: lead.marketingConsent ?? false,
      at: new Date().toISOString(),
    },
  };
  await Promise.all([forward(payload, reference, stage), sendLeadEmail(payload)]);

  const estimate = estimateForMonthly(lead.budget, lead.credit);
  return Response.json({ ok: true, reference, estimate });
}
