import { updateApplicationStatus } from "@/app/actions";
import type { ApplicationStatus } from "@/lib/worker-data";
import type { Dict } from "@/lib/i18n";

const OPTIONS: { value: string; key: ApplicationStatus }[] = [
  { value: "APPLIED", key: "applied" },
  { value: "SHORTLISTED", key: "shortlisted" },
  { value: "INTERVIEW", key: "interview" },
  { value: "HIRED", key: "hired" },
  { value: "REJECTED", key: "rejected" },
];

export default function StatusForm({
  appId,
  current,
  statuses,
  updateLabel,
}: {
  appId: string;
  current: ApplicationStatus;
  statuses: Dict["worker"]["statuses"];
  updateLabel: string;
}) {
  const currentValue = current.toUpperCase();
  return (
    <form
      action={updateApplicationStatus.bind(null, appId)}
      className="flex items-center justify-end gap-1.5"
    >
      <select
        name="status"
        defaultValue={OPTIONS.some((o) => o.value === currentValue) ? currentValue : "APPLIED"}
        className="rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-semibold text-stone-600 outline-none focus:border-emerald-500"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {statuses[o.key]}
          </option>
        ))}
      </select>
      <input
        type="text"
        name="reason"
        placeholder="Reason (optional)"
        className="w-32 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs text-stone-600 outline-none focus:border-emerald-500"
      />
      <button
        type="submit"
        className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-600"
      >
        {updateLabel}
      </button>
    </form>
  );
}
