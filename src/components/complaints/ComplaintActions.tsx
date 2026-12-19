"use client";

import { useActionState } from "react";
import { updateComplaint, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";

const initial: ActionResult = { ok: true };

export default function ComplaintActions({
  complaintId,
  c,
  assignees = [],
}: {
  complaintId: string;
  c: Dict["complaints"];
  assignees?: { id: string; label: string }[];
}) {
  const [state, formAction, pending] = useActionState(
    updateComplaint.bind(null, complaintId),
    initial
  );
  const sel =
    "rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-semibold text-stone-600 outline-none focus:border-emerald-500";

  return (
    <form action={formAction} className="flex flex-col items-end gap-1.5">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <select name="status" defaultValue="" className={sel}>
          <option value="">{c.updateCase}</option>
          <option value="OPEN">{c.statuses.open}</option>
          <option value="UNDER_REVIEW">{c.statuses.underReview}</option>
          <option value="WAITING_INFO">{c.statuses.waitingInfo}</option>
          <option value="ESCALATED">{c.statuses.escalated}</option>
          <option value="RESOLVED">{c.statuses.resolved}</option>
          <option value="CLOSED">{c.statuses.closed}</option>
          <option value="REJECTED">{c.statuses.rejected}</option>
          <option value="REFERRED">{c.statuses.referred}</option>
        </select>
        <select name="priority" defaultValue="" className={sel}>
          <option value="">{c.priority}</option>
          <option value="LOW">{c.low}</option>
          <option value="NORMAL">{c.normal}</option>
          <option value="HIGH">{c.high}</option>
          <option value="URGENT">{c.urgent}</option>
        </select>
        {assignees.length > 0 && (
          <select name="assignedToId" defaultValue="" className={sel}>
            <option value="">{c.assignedTo}: {c.unassigned}</option>
            {assignees.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        )}
        <input
          name="investigation"
          placeholder={c.investigationLabel}
          className="w-32 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
        />
        <input
          name="resolution"
          placeholder={c.resolutionLabel}
          className="w-32 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-600 disabled:opacity-60"
        >
          {c.updateCase}
        </button>
      </div>
      {state.error && (
        <span className="text-[10px] font-semibold text-red-500">{state.error}</span>
      )}
    </form>
  );
}
