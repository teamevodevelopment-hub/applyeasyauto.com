import { randomUUID } from "node:crypto";
import { leadSchema } from "@/lib/application";
import { estimateRange } from "@/lib/finance";

/**
 * Receives a completed application.
 *
 * Set LEAD_WEBHOOK_URL to forward every lead as JSON to your CRM, Zapier/Make,
 * Google Sheets or email automation. Personal details are never written to logs.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return Response.json({ ok: false, error: "Some answers need another look", fields }, { status: 422 });
  }

  const lead = parsed.data;
  if (lead.company) {
    // Bot filled the hidden field: pretend success, store nothing.
    return Response.json({ ok: true, reference: "EA-" + randomUUID().slice(0, 6).toUpperCase(), estimate: null });
  }

  const reference = "EA-" + randomUUID().slice(0, 6).toUpperCase();
  const estimate = estimateRange(lead.budget, lead.credit);

  const payload = {
    reference,
    receivedAt: new Date().toISOString(),
    source: "applyeasyauto.com",
    language: lead.locale, // "fr" means the specialist should call back in French
    applicant: {
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      phone: lead.phone,
      postalCode: lead.postalCode.toUpperCase().replace(/\s/g, "").replace(/^(.{3})/, "$1 "),
      dateOfBirth: lead.dateOfBirth,
    },
    request: {
      vehicle: lead.vehicle,
      monthlyBudget: lead.budget,
      timing: lead.timing,
      tradeIn: lead.tradeIn,
    },
    profile: {
      credit: lead.credit,
      newcomer: lead.newcomer ?? false,
      employment: lead.employment,
      monthlyIncome: lead.income,
      timeWithIncome: lead.tenure,
      housing: lead.housing,
    },
    consent: {
      contactAndSoftCheck: true,
      marketing: lead.marketingConsent ?? false,
      at: new Date().toISOString(),
      ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
    },
    attribution: lead.attribution ?? {},
    estimate: { low: estimate.low, high: estimate.high, assumedApr: estimate.apr, months: estimate.months },
  };

  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) console.error(`[leads] webhook returned ${res.status} for ${reference}`);
    } catch {
      console.error(`[leads] webhook unreachable for ${reference}`);
    }
  } else {
    console.warn(`[leads] ${reference} received but LEAD_WEBHOOK_URL is not set, so it was not delivered anywhere.`);
  }

  return Response.json({ ok: true, reference, estimate: { low: estimate.low, high: estimate.high, apr: estimate.apr, months: estimate.months } });
}
