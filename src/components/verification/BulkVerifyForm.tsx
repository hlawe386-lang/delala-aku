"use client";

import { useActionState } from "react";
import { bulkReviewVerification, type ActionResult } from "@/app/actions";

const initial: ActionResult = { ok: false };

export default function BulkVerifyForm({
  children,
  labels,
}: {
  children: React.ReactNode;
  labels: { selectAll: string; approve: string; reject: string };
}) {
  const [state, formAction, pending] = useActionState(bulkReviewVerification, initial);

  return (
    <form action={formAction}>
      {children}
      <div className="flex flex-wrap items-center gap-2 border-t border-brand-100 bg-brand-50/40 px-5 py-3">
        <SelectAll label={labels.selectAll} />
        <div className="ml-auto flex gap-2">
          <button
            type="submit"
            name="decision"
            value="APPROVED"
            disabled={pending}
            className="pressable rounded-lg bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-50"
          >
            {labels.approve}
          </button>
          <button
            type="submit"
            name="decision"
            value="REJECTED"
            disabled={pending}
            className="pressable rounded-lg border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {labels.reject}
          </button>
        </div>
      </div>
      {state.error && <p className="px-5 py-2 text-xs font-semibold text-red-500">{state.error}</p>}
      {state.ok && <p className="px-5 py-2 text-xs font-semibold text-brand-600">Done</p>}
    </form>
  );
}

function SelectAll({ label }: { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-stone-600">
      <input
        type="checkbox"
        className="h-3.5 w-3.5 accent-brand-700"
        onChange={(e) => {
          const form = e.currentTarget.closest("form");
          form?.querySelectorAll<HTMLInputElement>('input[name="vids"]').forEach((c) => {
            c.checked = e.currentTarget.checked;
          });
        }}
      />
      {label}
    </label>
  );
}
