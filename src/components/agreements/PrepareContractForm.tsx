"use client";

import { useActionState } from "react";
import { prepareContract, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1 block text-xs font-semibold text-stone-500">{children}</span>
  );
}

export default function PrepareContractForm({
  a,
  applications,
  brokers = [],
}: {
  a: Dict["agreements"];
  applications: { id: string; label: string }[];
  brokers?: { id: string; label: string }[];
}) {
  const [state, formAction, pending] = useActionState(prepareContract, initial);

  return (
    <form
      action={formAction}
      className="grid gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3"
    >
      <label className="block sm:col-span-2 lg:col-span-3">
        <Label>{a.selectApplication} *</Label>
        <select name="applicationId" required className={inputCls} defaultValue="">
          <option value="" disabled>
            —
          </option>
          {applications.map((app) => (
            <option key={app.id} value={app.id}>
              {app.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <Label>{a.jobType}</Label>
        <select name="jobType" className={inputCls} defaultValue="FULL_TIME">
          <option value="FULL_TIME">{a.fullTime}</option>
          <option value="PART_TIME">{a.partTime}</option>
          <option value="CONTRACT">{a.contract}</option>
        </select>
      </label>
      <label className="block">
        <Label>{a.salaryType}</Label>
        <select name="salaryType" className={inputCls} defaultValue="MONTHLY">
          <option value="MONTHLY">{a.monthly}</option>
          <option value="DAILY">{a.daily}</option>
        </select>
      </label>
      <label className="block">
        <Label>{a.salaryAmount}</Label>
        <input name="salary" type="number" min="0" className={inputCls} placeholder="e.g. 8000" />
      </label>
      <label className="block">
        <Label>{a.workingHours}</Label>
        <input name="workingHours" className={inputCls} placeholder="e.g. 8 hrs/day, Mon–Sat" />
      </label>
      <label className="block">
        <Label>{a.duration}</Label>
        <input name="duration" className={inputCls} placeholder="e.g. 12 months" />
      </label>
      <label className="block">
        <Label>{a.startDate}</Label>
        <input name="startDate" type="date" className={inputCls} />
      </label>
      <label className="block">
        <Label>{a.endDate}</Label>
        <input name="endDate" type="date" className={inputCls} />
      </label>
      <label className="block">
        <Label>{a.probation}</Label>
        <input name="probation" className={inputCls} placeholder="e.g. 3 months" />
      </label>
      <label className="block sm:col-span-2">
        <Label>{a.benefits}</Label>
        <input name="benefits" className={inputCls} placeholder="Health insurance, transport..." />
      </label>
      <label className="block sm:col-span-2">
        <Label>{a.leavePolicy}</Label>
        <input name="leavePolicy" className={inputCls} placeholder="Annual leave: 16 days..." />
      </label>
      <label className="block sm:col-span-2">
        <Label>{a.employerDuties}</Label>
        <input name="employerDuties" className={inputCls} />
      </label>
      <label className="block sm:col-span-2">
        <Label>{a.employeeDuties}</Label>
        <input name="employeeDuties" className={inputCls} />
      </label>
      <label className="block sm:col-span-2">
        <Label>{a.responsibilities}</Label>
        <input name="responsibilities" className={inputCls} />
      </label>
      <label className="block sm:col-span-2 lg:col-span-3">
        <Label>{a.terminationClause}</Label>
        <input
          name="terminationClause"
          className={inputCls}
          placeholder="Either party may terminate with 30 days written notice..."
        />
      </label>
      <label className="block sm:col-span-2 lg:col-span-3">
        <Label>{a.disputeClause}</Label>
        <input
          name="disputeClause"
          className={inputCls}
          placeholder="Disputes resolved through DELALA mediation then Axum labor office..."
        />
      </label>
      <label className="block sm:col-span-2 lg:col-span-3">
        <Label>{a.brokerDuty}</Label>
        <input
          name="brokerDuty"
          className={inputCls}
          placeholder="Facilitate placement, verify documents, ensure contract compliance"
        />
      </label>
      {brokers.length > 0 && (
        <label className="block sm:col-span-2 lg:col-span-3">
          <Label>{a.broker}</Label>
          <select name="brokerId" className={inputCls} defaultValue="">
            <option value="">— Auto (from referral) —</option>
            {brokers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
      )}

      {state.error && (
        <p className="sm:col-span-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 lg:col-span-3">
          {state.error}
        </p>
      )}
      {state.ok && !state.error && (
        <p className="sm:col-span-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 lg:col-span-3">
          Contract created
        </p>
      )}

      <div className="sm:col-span-2 lg:col-span-3">
        <button
          type="submit"
          disabled={pending || applications.length === 0}
          className="rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60"
        >
          {pending ? "..." : a.submit}
        </button>
      </div>
    </form>
  );
}
