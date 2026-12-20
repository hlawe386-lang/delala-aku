"use client";

import { useActionState } from "react";
import { Bell, Trash2 } from "lucide-react";
import { saveJobAlert, deleteJobAlert, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";

const initial: ActionResult = { ok: false };

export default function JobAlertForm({
  labels,
  alerts,
}: {
  labels: Dict["ui"];
  alerts: { id: string; keywords: string; location: string | null }[];
}) {
  const [state, formAction, pending] = useActionState(saveJobAlert, initial);

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
      <h3 className="flex items-center gap-2 text-sm font-extrabold text-brand-950">
        <Bell className="h-4 w-4 text-gold-500" />
        {labels.jobAlerts}
      </h3>
      <form action={formAction} className="mt-3 flex flex-wrap items-center gap-2">
        <input
          name="keywords"
          required
          placeholder={labels.alertKeywords}
          className="min-w-0 flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
        />
        <input
          name="location"
          placeholder={labels.alertLocation}
          className="w-32 rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
        />
        <button
          type="submit"
          disabled={pending}
          className="pressable rounded-lg bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {labels.saveAlert}
        </button>
      </form>
      {state.ok && <p className="mt-2 text-xs font-semibold text-brand-600">{labels.alertSaved}</p>}
      {state.error && <p className="mt-2 text-xs font-semibold text-red-500">{state.error}</p>}
      {alerts.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {alerts.map((a) => (
            <li key={a.id} className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-xs">
              <span className="font-semibold text-stone-700">
                {a.keywords}
                {a.location && <span className="text-stone-400"> · {a.location}</span>}
              </span>
              <form action={deleteJobAlert.bind(null, a.id)}>
                <button className="text-stone-400 transition hover:text-red-500" aria-label="Delete">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
