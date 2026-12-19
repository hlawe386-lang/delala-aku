"use client";

import { useActionState } from "react";
import { updateEmployerProfile, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function EmployerProfileForm({
  f,
  r,
  profile,
}: {
  f: Dict["employerDash"]["postJobForm"];
  r: Dict["register"];
  profile: {
    companyName: string;
    businessType: string;
    tin: string;
    address: string;
    contactPerson: string;
    employeeCount: number;
    email: string;
  };
}) {
  const [state, formAction, pending] = useActionState(updateEmployerProfile, initial);
  const lbl = "mb-1 block text-xs font-semibold text-stone-500";

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className={lbl}>{r.companyName} *</span>
        <input name="companyName" required defaultValue={profile.companyName} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{r.businessType}</span>
        <input name="businessType" defaultValue={profile.businessType} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{r.tin}</span>
        <input name="tin" defaultValue={profile.tin} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.employeeCount}</span>
        <input name="employeeCount" type="number" min={0} defaultValue={profile.employeeCount || ""} className={inputCls} />
      </label>
      <label className="block sm:col-span-2">
        <span className={lbl}>{r.address}</span>
        <input name="address" defaultValue={profile.address} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.contactPerson}</span>
        <input name="contactPerson" defaultValue={profile.contactPerson} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{r.email}</span>
        <input name="email" type="email" defaultValue={profile.email} className={inputCls} />
      </label>

      {state.error && (
        <p className="sm:col-span-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">{state.error}</p>
      )}
      {state.ok && !state.error && (
        <p className="sm:col-span-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">{f.saveChanges}</p>
      )}

      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60">
          {pending ? "..." : f.saveChanges}
        </button>
      </div>
    </form>
  );
}
