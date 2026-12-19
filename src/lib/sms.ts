// SMS gateway — supports AfroSMS (Ethiopia) and Twilio via env vars.
// Set SMS_PROVIDER=afrosms|twilio. Without config, messages are logged and
// the OTP dev-code fallback in actions.ts keeps demo mode working.

export interface SmsResult {
  ok: boolean;
  provider: string;
  error?: string;
}

function normalizePhone(phone: string): string {
  // AfroSMS expects 09xxxxxxxx or +2519xxxxxxxx; keep digits with leading +
  return phone.startsWith("+") ? phone : `+${phone.replace(/^0/, "251")}`;
}

export async function sendSms(phone: string, message: string): Promise<SmsResult> {
  const provider = (process.env.SMS_PROVIDER ?? "").toLowerCase();

  if (provider === "afrosms") {
    const apiKey = process.env.AFROSMS_API_KEY;
    const senderId = process.env.AFROSMS_SENDER_ID ?? "DELALA";
    if (!apiKey) return { ok: false, provider, error: "AFROSMS_API_KEY not set" };
    try {
      const res = await fetch("https://api.afromessage.com/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          action: "send",
          apiKey,
          to: normalizePhone(phone),
          message,
          senderId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const ok = res.ok && (data.status === "success" || data.messages?.[0]?.status === "success");
      return { ok, provider, error: ok ? undefined : JSON.stringify(data) };
    } catch (e) {
      return { ok: false, provider, error: e instanceof Error ? e.message : "SMS request failed" };
    }
  }

  if (provider === "twilio") {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;
    if (!sid || !token || !from) {
      return { ok: false, provider, error: "TWILIO_ACCOUNT_SID/AUTH_TOKEN/FROM_NUMBER not set" };
    }
    try {
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({ To: normalizePhone(phone), From: from, Body: message }),
        }
      );
      const data = await res.json().catch(() => ({}));
      const ok = res.ok && !!data.sid;
      return { ok, provider, error: ok ? undefined : data.message ?? "Twilio error" };
    } catch (e) {
      return { ok: false, provider, error: e instanceof Error ? e.message : "SMS request failed" };
    }
  }

  // No provider configured — log for dev, caller falls back to devCode.
  console.log(`[sms:dev] to=${phone} msg=${message}`);
  return { ok: false, provider: "none", error: "SMS_PROVIDER not configured" };
}

export function isSmsConfigured(): boolean {
  const p = (process.env.SMS_PROVIDER ?? "").toLowerCase();
  return p === "afrosms" || p === "twilio";
}
