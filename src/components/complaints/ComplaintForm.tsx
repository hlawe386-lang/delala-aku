"use client";

import { useActionState } from "react";
import { submitComplaint, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };
const reasons = [
  "Unpaid salary",
  "Contract disagreement",
  "Broker service issue",
  "Unsafe working conditions",
  "Discrimination",
  "Other",
];
const categories = ["SALARY", "CONTRACT", "BROKER", "SAFETY", "DISCRIMINATION", "OTHER"];

export default function ComplaintForm({
  c,
  jobs,
  contracts = [],
}: {
  c: Dict["complaints"];
  jobs: { id: string; label: string }[];
  contracts?: { id: string; label: string }[];
}) {
  const [state, formAction, pending] = useActionState(submitComplaint, initial);

  return (
    <form action={formAction} className="grid gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          {c.category} *
        </span>
        <select name="category" required className={inputCls} defaultValue="">
          <option value="" disabled>
            —
          </option>
          {categories.map((k) => (
            <option key={k} value={k}>
              {c.categories[k as keyof typeof c.categories]}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          {c.reason} *
        </span>
        <select name="reason" required className={inputCls} defaultValue="">
          <option value="" disabled>
            —
          </option>
          {reasons.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          {c.respondent}
        </span>
        <input name="respondent" className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          {c.priority}
        </span>
        <select name="priority" className={inputCls} defaultValue="NORMAL">
          <option value="LOW">{c.low}</option>
          <option value="NORMAL">{c.normal}</option>
          <option value="HIGH">{c.high}</option>
          <option value="URGENT">{c.urgent}</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          {c.job}
        </span>
        <select name="jobId" className={inputCls} defaultValue="">
          <option value="">—</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          {c.contractNo} (optional)
        </span>
        <select name="contractId" className={inputCls} defaultValue="">
          <option value="">—</option>
          {contracts.map((ct) => (
            <option key={ct.id} value={ct.id}>
              {ct.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block sm:col-span-2 lg:col-span-3">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          {c.details}
        </span>
        <textarea name="details" rows={3} className={inputCls} />
      </label>
      <label className="block sm:col-span-2 lg:col-span-3">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          Evidence / Attachment (image or PDF, max 5MB)
        </span>
        <input
          name="evidenceFile"
          type="file"
          accept="image/png,image/jpeg,image/webp,application/pdf"
          className="w-full text-sm text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-emerald-700"
        />
      </label>

      {state.error && (
        <p className="sm:col-span-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 lg:col-span-3">
          {state.error}
        </p>
      )}
      {state.ok && !state.error && (
        <p className="sm:col-span-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 lg:col-span-3">
          Complaint submitted
        </p>
      )}

      <div className="sm:col-span-2 lg:col-span-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60"
        >
          {pending ? "..." : c.submit}
        </button>
      </div>
    </form>
  );
}
