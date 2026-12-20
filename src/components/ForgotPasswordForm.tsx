"use client";

import { useState, useActionState } from "react";
import Link from "next/link";
import {
  requestPasswordReset,
  resetPasswordWithOtp,
  type ActionResult,
} from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function ForgotPasswordForm({ t }: { t: Dict }) {
  const f = t.forgot;
  const [step, setStep] = useState<1 | 2>(1);
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (prev: ActionResult | null, fd: FormData) => {
      const res = await resetPasswordWithOtp(prev, fd);
      if (res.ok) setDone(true);
      return res;
    },
    initial
  );

  async function sendCode() {
    if (!phone.trim()) return;
    setSending(true);
    setSendError(null);
    const res = await requestPasswordReset(phone);
    setSending(false);
    if (!res.ok) {
      setSendError(res.error ?? "Error");
      return;
    }
    if (res.devCode) setDevCode(res.devCode);
    setStep(2);
  }

  if (done) {
    return (
      <div className="mt-6 space-y-4">
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {f.success}
        </p>
        <Link
          href="/login"
          className="block w-full rounded-xl bg-brand-700 py-3 text-center text-sm font-bold text-white shadow-md transition hover:bg-brand-600"
        >
          {f.back}
        </Link>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-stone-600">
            {f.phone}
          </span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className={inputCls}
            placeholder="+251 9XX XXX XXX"
          />
        </label>
        {sendError && (
          <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
            {sendError}
          </p>
        )}
        <button
          type="button"
          onClick={sendCode}
          disabled={sending || !phone.trim()}
          className="w-full rounded-xl bg-brand-700 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-600 disabled:opacity-60"
        >
          {sending ? "..." : f.sendCode}
        </button>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="phone" value={phone} />
      {devCode && (
        <p className="rounded-xl bg-gold-50 px-4 py-2.5 text-center text-xs font-semibold text-gold-700">
          Demo code: <span className="font-black">{devCode}</span>
        </p>
      )}
      <p className="rounded-xl bg-brand-50 px-4 py-2.5 text-center text-xs font-medium text-stone-500">
        {f.codeSent}
      </p>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-stone-600">
          {f.code}
        </span>
        <input name="otp" required inputMode="numeric" className={inputCls} placeholder="123456" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-stone-600">
          {f.newPassword}
        </span>
        <input name="password" type="password" required minLength={6} className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-stone-600">
          {f.confirmPassword}
        </span>
        <input name="confirm" type="password" required minLength={6} className={inputCls} />
      </label>
      {state.error && (
        <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-brand-700 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-600 disabled:opacity-60"
      >
        {pending ? "..." : f.reset}
      </button>
      <button
        type="button"
        onClick={() => setStep(1)}
        className="w-full text-center text-xs font-semibold text-stone-400 hover:text-brand-700"
      >
        ← {f.phone}: {phone}
      </button>
    </form>
  );
}
