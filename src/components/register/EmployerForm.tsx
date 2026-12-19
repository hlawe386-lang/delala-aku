"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerEmployer, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { Field, inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function EmployerForm({ t }: { t: Dict }) {
  const r = t.register;
  const [state, formAction, pending] = useActionState(registerEmployer, initial);

  return (
    <form action={formAction} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={r.companyName} required>
          <input name="companyName" required className={inputCls} placeholder="e.g. Axum Construction PLC" />
        </Field>
        <Field label={r.businessType} required>
          <select name="businessType" required className={inputCls} defaultValue="">
            <option value="" disabled>Select</option>
            {["Construction", "Hospitality", "Trading", "Transport", "Agriculture", "Manufacturing", "Services", "Other"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label={r.tin}>
          <input name="tin" className={inputCls} placeholder="TIN-XXXXXX" />
        </Field>
        <Field label={r.phone} required>
          <input name="phone" required className={inputCls} placeholder="+251 9XX XXX XXX" />
        </Field>
        <Field label={r.password} required>
          <input name="password" type="password" required className={inputCls} />
        </Field>
        <Field label={r.email}>
          <input name="email" type="email" className={inputCls} placeholder="hr@company.et" />
        </Field>
        <Field label={r.address} className="sm:col-span-2">
          <input name="address" className={inputCls} placeholder="Axum, Tigray, Ethiopia" />
        </Field>
        <Field label={r.fullName} required>
          <input name="fullName" required className={inputCls} placeholder="Contact person full name" />
        </Field>
      </div>

      {state.error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
          {state.error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-amber-400 px-8 py-3 text-sm font-bold text-emerald-950 shadow-md transition hover:bg-amber-300 disabled:opacity-60"
        >
          {pending ? "..." : r.submit}
        </button>
        <p className="text-xs text-stone-400">
          {r.haveAccount}{" "}
          <Link href="/login" className="font-semibold text-emerald-700">
            {r.login}
          </Link>
        </p>
      </div>
    </form>
  );
}
