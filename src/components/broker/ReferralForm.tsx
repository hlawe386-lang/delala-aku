"use client";

import { useActionState } from "react";
import { createReferral, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export type JobOption = { id: string; label: string };
export type WorkerOption = { id: string; label: string };

export default function ReferralForm({
  b,
  jobs,
  workers,
  defaultJobId,
}: {
  b: Dict["broker"];
  jobs: JobOption[];
  workers: WorkerOption[];
  defaultJobId?: string;
}) {
  const [state, formAction, pending] = useActionState(createReferral, initial);

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
    >
      <h3 className="font-bold text-brand-950">{b.submitReferral}</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {b.selectJob} *
          </span>
          <select
            name="jobId"
            required
            className={inputCls}
            defaultValue={defaultJobId ?? ""}
          >
            <option value="" disabled>
              Select
            </option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.label}
              </option>
            ))}
          </select>
        </label>
        {workers.length > 0 && (
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-stone-500">
              {b.registeredWorker}
            </span>
            <select name="workerId" className={inputCls} defaultValue="">
              <option value="">—</option>
              {workers.map((w) => (
                <option key={w.id} value={w.id}>{w.label}</option>
              ))}
            </select>
          </label>
        )}
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {b.workerName}
          </span>
          <input name="workerName" className={inputCls} placeholder="e.g. Mulugeta Ayele (if not registered)" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {b.commissionAmount}
          </span>
          <input name="commission" type="number" min={0} step="0.01" className={inputCls} placeholder="0" />
        </label>
      </div>

      {state.error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-4 rounded-xl bg-brand-700 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        {pending ? "..." : b.submitReferral}
      </button>
    </form>
  );
}
