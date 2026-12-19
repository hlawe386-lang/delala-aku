"use client";

import { useActionState, useState, useTransition } from "react";
import { ShieldCheck } from "lucide-react";
import { requestOtp, verifyOtp, type ActionResult } from "@/app/actions";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function PhoneVerify({
  phone,
  verified,
  labels,
}: {
  phone: string;
  verified: boolean;
  labels: {
    title: string;
    desc: string;
    verified: string;
    request: string;
    enterCode: string;
    verify: string;
    sent: string;
  };
}) {
  const [state, formAction, pending] = useActionState(verifyOtp, initial);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [reqPending, startReq] = useTransition();

  if (verified) {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
        <ShieldCheck className="h-4 w-4" />
        {labels.verified} — {phone}
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-stone-600">{phone}</p>
      {!sent ? (
        <button
          type="button"
          disabled={reqPending}
          onClick={() =>
            startReq(async () => {
              const res = await requestOtp();
              if (res.ok) {
                setSent(true);
                if (res.devCode) setDevCode(res.devCode);
              }
            })
          }
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:opacity-60"
        >
          <ShieldCheck className="h-4 w-4" />
          {reqPending ? "..." : labels.request}
        </button>
      ) : (
        <form action={formAction} className="mt-3 flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-stone-500">{labels.enterCode}</span>
            <input name="otp" inputMode="numeric" maxLength={6} required className={`${inputCls} w-36 tracking-widest`} />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:opacity-60"
          >
            {pending ? "..." : labels.verify}
          </button>
          {devCode && (
            <p className="w-full text-xs font-semibold text-amber-700">
              {labels.sent}: <span className="font-mono">{devCode}</span>
            </p>
          )}
          {!state.ok && state.error && (
            <p className="w-full text-xs font-semibold text-red-600">{state.error}</p>
          )}
        </form>
      )}
    </div>
  );
}
