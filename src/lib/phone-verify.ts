import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Text-message code check for the applicant's phone number, through Twilio Verify.
 * Server only. Twilio creates, sends and checks the codes; we never store them.
 *
 * Turned on by these environment variables (see .env.example):
 *   TWILIO_ACCOUNT_SID, TWILIO_VERIFY_SERVICE_SID, and either
 *   TWILIO_API_KEY + TWILIO_API_SECRET (recommended) or TWILIO_AUTH_TOKEN.
 */

const env = () => {
  const account = process.env.TWILIO_ACCOUNT_SID ?? "";
  const service = process.env.TWILIO_VERIFY_SERVICE_SID ?? "";
  const apiKey = process.env.TWILIO_API_KEY ?? "";
  const secret = (apiKey ? process.env.TWILIO_API_SECRET : process.env.TWILIO_AUTH_TOKEN) ?? "";
  return { account, service, user: apiKey || account, secret };
};

export const phoneCheckEnabled = () => {
  const e = env();
  return Boolean(e.account && e.service && e.secret);
};

const e164 = (digits: string) => `+1${digits}`;

type Twilio = { status: number; code?: number; verifyStatus?: string };

async function call(path: "Verifications" | "VerificationCheck", params: Record<string, string>): Promise<Twilio> {
  const { service, user, secret } = env();
  try {
    const res = await fetch(`https://verify.twilio.com/v2/Services/${service}/${path}`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${user}:${secret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(params),
      signal: AbortSignal.timeout(8000),
    });
    const json = (await res.json().catch(() => ({}))) as { code?: number; status?: string };
    return { status: res.status, code: json.code, verifyStatus: json.status };
  } catch {
    return { status: 0 };
  }
}

/**
 * Why a code couldn't be sent or checked:
 * - number:      not a textable number (invalid, landline, blocked country or prefix)
 * - tooMany:     too many codes or tries for this number; wait and try again
 * - wrong:       the code doesn't match
 * - expired:     no pending code (expired after 10 minutes, or already used)
 * - unavailable: Twilio is down, misconfigured or out of credit; not the visitor's fault
 */
export type VerifyError = "number" | "tooMany" | "wrong" | "expired" | "unavailable";

const NUMBER_CODES = new Set([60200, 60205, 21211, 21614, 60410, 60605, 60220]);

export async function sendCode(digits: string, locale: "en" | "fr"): Promise<{ ok: true } | { ok: false; error: VerifyError }> {
  const r = await call("Verifications", { To: e164(digits), Channel: "sms", Locale: locale });
  if (r.status === 201 || r.status === 200) return { ok: true };
  if (r.code === 60203 || r.status === 429) return { ok: false, error: "tooMany" };
  if (r.code && NUMBER_CODES.has(r.code)) return { ok: false, error: "number" };
  console.error(`[verify] could not send a code: HTTP ${r.status}, Twilio code ${r.code ?? "none"}`);
  return { ok: false, error: "unavailable" };
}

export async function checkCode(digits: string, code: string): Promise<{ ok: true } | { ok: false; error: VerifyError }> {
  const r = await call("VerificationCheck", { To: e164(digits), Code: code });
  if (r.status === 200 && r.verifyStatus === "approved") return { ok: true };
  if (r.status === 200) return { ok: false, error: "wrong" };
  if (r.status === 404 || r.code === 20404) return { ok: false, error: "expired" };
  if (r.code === 60202 || r.status === 429) return { ok: false, error: "tooMany" };
  console.error(`[verify] could not check a code: HTTP ${r.status}, Twilio code ${r.code ?? "none"}`);
  return { ok: false, error: "unavailable" };
}

// ---------- Proof of verification ----------
// A signed token ties the result to this application (leadId) and this number, so
// the final submission can't claim a verified phone it never had.
// "v" = verified by code. "u" = Twilio was unavailable, so the lead goes through
// marked unverified instead of being lost.

type Kind = "v" | "u";
const TOKEN_HOURS = 24;

const sign = (kind: Kind, leadId: string, digits: string, exp: number) =>
  createHmac("sha256", env().secret).update(`ea-phone|${kind}|${leadId}|${digits}|${exp}`).digest("base64url");

export function issueToken(kind: Kind, leadId: string, digits: string) {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_HOURS * 3600;
  return `${kind}.${exp}.${sign(kind, leadId, digits, exp)}`;
}

/** "verified", "unverified" (Twilio was down), or null when the token is missing, forged or expired. */
export function readToken(token: string | undefined, leadId: string, digits: string): "verified" | "unverified" | null {
  if (!token || !phoneCheckEnabled()) return null;
  const [kind, expRaw, sig] = token.split(".");
  const exp = Number(expRaw);
  if ((kind !== "v" && kind !== "u") || !Number.isInteger(exp) || !sig || exp < Date.now() / 1000) return null;
  const expected = Buffer.from(sign(kind, leadId, digits, exp));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return kind === "v" ? "verified" : "unverified";
}
