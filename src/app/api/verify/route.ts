import { z } from "zod";
import { phoneDigits } from "@/lib/application";
import { checkCode, issueToken, phoneCheckEnabled, sendCode } from "@/lib/phone-verify";

/**
 * Text-message code check for the application's phone number.
 *   { action: "send",  leadId, phone, locale } → texts a 6-digit code
 *   { action: "check", leadId, phone, code }   → returns a signed token when the code is right
 * Twilio limits codes per number (and blocks SMS fraud); the per-visitor limit below
 * stops one visitor from texting many different numbers. Numbers are never logged.
 */

const body = z.object({
  action: z.enum(["send", "check"]),
  leadId: z.string().uuid(),
  phone: z.string().max(30),
  code: z.string().regex(/^\d{4,10}$/).optional(),
  locale: z.enum(["en", "fr"]).default("en"),
});

// Best effort: each server instance remembers recent sends per visitor for 10 minutes.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_SENDS = 6;
const sends = new Map<string, number[]>();
function allowSend(ip: string) {
  const now = Date.now();
  const recent = (sends.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_SENDS) return false;
  recent.push(now);
  sends.set(ip, recent);
  if (sends.size > 5000) sends.clear(); // keep memory bounded
  return true;
}

export async function POST(request: Request) {
  if (!phoneCheckEnabled()) return Response.json({ ok: false, error: "disabled" }, { status: 503 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  const { action, leadId, phone, code, locale } = parsed.data;
  const digits = phoneDigits(phone);
  if (!/^[2-9]\d{9}$/.test(digits)) return Response.json({ ok: false, error: "number" }, { status: 422 });

  if (action === "send") {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (!allowSend(ip)) return Response.json({ ok: false, error: "tooMany" }, { status: 429 });
    const sent = await sendCode(digits, locale);
    if (sent.ok) return Response.json({ ok: true });
    // Twilio is down or out of credit: let the applicant carry on, marked unverified.
    if (sent.error === "unavailable") return Response.json({ ok: false, error: "unavailable", token: issueToken("u", leadId, digits) });
    return Response.json({ ok: false, error: sent.error }, { status: sent.error === "tooMany" ? 429 : 422 });
  }

  if (!code) return Response.json({ ok: false, error: "wrong" }, { status: 422 });
  const checked = await checkCode(digits, code);
  if (checked.ok) return Response.json({ ok: true, token: issueToken("v", leadId, digits) });
  if (checked.error === "unavailable") return Response.json({ ok: false, error: "unavailable", token: issueToken("u", leadId, digits) });
  return Response.json({ ok: false, error: checked.error }, { status: checked.error === "tooMany" ? 429 : 422 });
}
