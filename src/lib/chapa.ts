// Chapa payment gateway (Ethiopia) — initialize checkout + verify transactions.
// Env: CHAPA_SECRET_KEY, CHAPA_BASE_URL (default https://api.chapa.co/v1),
//      NEXT_PUBLIC_APP_URL for callbacks.

const BASE = () => process.env.CHAPA_BASE_URL ?? "https://api.chapa.co/v1";
const SECRET = () => process.env.CHAPA_SECRET_KEY ?? "";

export function isChapaConfigured(): boolean {
  return !!process.env.CHAPA_SECRET_KEY;
}

export function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export interface ChapaInitResult {
  ok: boolean;
  checkoutUrl?: string;
  txRef?: string;
  error?: string;
}

export async function chapaInitialize(opts: {
  amount: number;
  currency?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  title: string;
  description?: string;
  txRef: string;
  callbackUrl?: string;
}): Promise<ChapaInitResult> {
  if (!isChapaConfigured()) return { ok: false, error: "CHAPA_SECRET_KEY not set" };
  try {
    const res = await fetch(`${BASE()}/transaction/initialize`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SECRET()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: String(opts.amount),
        currency: opts.currency ?? "ETB",
        email: opts.email,
        first_name: opts.firstName ?? "DELALA",
        last_name: opts.lastName ?? "User",
        phone_number: opts.phone ?? "",
        title: opts.title,
        description: opts.description ?? opts.title,
        tx_ref: opts.txRef,
        callback_url: opts.callbackUrl ?? `${appUrl()}/api/payments/chapa/callback`,
        return_url: `${appUrl()}/commissions?paid=1`,
        customization: { title: "DELALA–AXUM", description: opts.title },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.status === "success" && data.data?.checkout_url) {
      return { ok: true, checkoutUrl: data.data.checkout_url, txRef: opts.txRef };
    }
    return { ok: false, error: data.message ?? "Chapa initialize failed" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Chapa request failed" };
  }
}

// Chapa Transfers API — send money from merchant balance to a recipient
// (bank account or mobile money). Dormant until CHAPA_AUTO_PAYOUTS=true
// and a LIVE secret key are configured.
export async function chapaTransfer(opts: {
  accountName: string;
  accountNumber: string;
  bankCode: string;
  amount: number;
  currency?: string;
}): Promise<{ ok: boolean; reference?: string; error?: string }> {
  if (!isChapaConfigured()) return { ok: false, error: "CHAPA_SECRET_KEY not set" };
  try {
    const res = await fetch(`${BASE()}/transfers`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SECRET()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        account_name: opts.accountName,
        account_number: opts.accountNumber,
        bank_code: opts.bankCode,
        amount: String(opts.amount),
        currency: opts.currency ?? "ETB",
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.status === "success") {
      return { ok: true, reference: data.data?.reference ?? data.data?.id };
    }
    return { ok: false, error: data.message ?? "Chapa transfer failed" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Chapa transfer failed" };
  }
}

export interface ChapaVerifyResult {
  ok: boolean;
  verified: boolean;
  amount?: number;
  currency?: string;
  txRef?: string;
  error?: string;
}

export async function chapaVerify(txRef: string): Promise<ChapaVerifyResult> {
  if (!isChapaConfigured()) return { ok: false, verified: false, error: "CHAPA_SECRET_KEY not set" };
  try {
    const res = await fetch(`${BASE()}/transaction/verify/${encodeURIComponent(txRef)}`, {
      headers: { Authorization: `Bearer ${SECRET()}` },
    });
    const data = await res.json().catch(() => ({}));
    const tx = data.data ?? {};
    const verified = res.ok && data.status === "success" && tx.status === "success";
    return {
      ok: true,
      verified,
      amount: tx.amount != null ? parseFloat(tx.amount) : undefined,
      currency: tx.currency,
      txRef: tx.tx_ref,
      error: verified ? undefined : tx.status ?? data.message,
    };
  } catch (e) {
    return { ok: false, verified: false, error: e instanceof Error ? e.message : "Chapa verify failed" };
  }
}
