"use client";

import { useActionState } from "react";
import { updateTicket, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";

const initial: ActionResult = { ok: true };
const sel =
  "rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-semibold text-stone-600 outline-none focus:border-emerald-500";

export default function TicketActions({
  ticketId,
  s,
  assignees = [],
}: {
  ticketId: string;
  s: Dict["support"];
  assignees?: { id: string; label: string }[];
}) {
  const [state, formAction] = useActionState(updateTicket.bind(null, ticketId), initial);

  return (
    <form action={formAction} className="flex flex-col items-end gap-1.5">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <select name="status" defaultValue="" className={sel}>
          <option value="">{s.ticketStatus}</option>
          <option value="OPEN">{s.open}</option>
          <option value="IN_PROGRESS">{s.inProgress}</option>
          <option value="WAITING_USER">{s.waitingUser}</option>
          <option value="RESOLVED">{s.resolved}</option>
          <option value="CLOSED">{s.closed}</option>
        </select>
        <select name="priority" defaultValue="" className={sel}>
          <option value="">{s.priority}</option>
          <option value="LOW">Low</option>
          <option value="NORMAL">Normal</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
        {assignees.length > 0 && (
          <select name="assignedToId" defaultValue="" className={sel}>
            <option value="">
              {s.assignedTo}: {s.unassigned}
            </option>
            {assignees.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        )}
        <input
          name="response"
          placeholder={s.responseLabel}
          className="w-32 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-600"
        >
          {s.update}
        </button>
      </div>
      {state.error && (
        <span className="text-[10px] font-semibold text-red-500">{state.error}</span>
      )}
    </form>
  );
}
