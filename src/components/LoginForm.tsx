"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginUser, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function LoginForm({ t }: { t: Dict }) {
  const r = t.register;
  const [state, formAction, pending] = useActionState(loginUser, initial);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-stone-600">
          {r.loginId}
        </span>
        <input name="phone" required className={inputCls} placeholder="+251 9XX XXX XXX / you@email.com" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-stone-600">
          {r.password}
        </span>
        <input name="password" type="password" required className={inputCls} />
        <div className="text-right">
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-stone-400 transition hover:text-brand-700 hover:underline"
          >
            {t.forgot.link}
          </Link>
        </div>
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
        {pending ? "..." : r.login}
      </button>
    </form>
  );
}
