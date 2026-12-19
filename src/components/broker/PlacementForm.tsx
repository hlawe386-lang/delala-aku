"use client";

import { updateReferralPlacement } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const options = [
  ["REFERRED", "referred"],
  ["INTERVIEW", "interview"],
  ["SUBMITTED", "submitted"],
  ["PLACED", "placed"],
  ["REJECTED", "rejectedPlacement"],
] as const;

export default function PlacementForm({
  referralId,
  current,
  b,
}: {
  referralId: string;
  current: string;
  b: Dict["broker"];
}) {
  return (
    <form
      action={updateReferralPlacement.bind(null, referralId)}
      className="flex flex-wrap items-center gap-1.5"
    >
      <select name="placementStatus" defaultValue={current} className={`${inputCls} !w-auto px-2 py-1 text-[11px]`}>
        {options.map(([v, k]) => (
          <option key={v} value={v}>{b[k as keyof typeof b] as string}</option>
        ))}
      </select>
      <input type="datetime-local" name="interviewAt" className="rounded-lg border border-stone-200 px-2 py-1 text-[11px]" />
      <button
        type="submit"
        className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-600"
      >
        {b.updatePlacement}
      </button>
    </form>
  );
}
