"use client";

import { useActionState } from "react";
import { submitFeedback, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function FeedbackForm({ s }: { s: Dict["support"] }) {
  const [state, formAction, pending] = useActionState(submitFeedback, initial);

  return (
    <form action={formAction} className="grid gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:grid-cols-2">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{s.rating} (1-5) *</span>
        <select name="rating" required className={inputCls} defaultValue="5">
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>{"★".repeat(r)} {r}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{s.comment}</span>
        <input name="comment" className={inputCls} />
      </label>
      {state.error && (
        <p className="sm:col-span-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">{state.error}</p>
      )}
      {state.ok && !state.error && (
        <p className="sm:col-span-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">{s.feedbackThanks}</p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60">
          {pending ? "..." : s.submitFeedback}
        </button>
      </div>
    </form>
  );
}
