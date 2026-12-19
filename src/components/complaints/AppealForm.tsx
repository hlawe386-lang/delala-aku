"use client";

import { useActionState } from "react";
import { appealComplaint, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function AppealForm({
  complaintId,
  c,
}: {
  complaintId: string;
  c: Dict["complaints"];
}) {
  const [state, formAction, pending] = useActionState(
    appealComplaint.bind(null, complaintId),
    initial
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input
        name="appealNote"
        required
        placeholder={c.appealNote}
        className={`${inputCls} max-w-[220px]`}
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-bold text-violet-700 transition hover:bg-violet-50 disabled:opacity-60"
      >
        {pending ? "..." : c.appeal}
      </button>
      {state.error && (
        <span className="text-[11px] font-semibold text-red-500">{state.error}</span>
      )}
    </form>
  );
}
