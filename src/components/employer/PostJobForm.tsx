"use client";

import { useActionState } from "react";
import { postJob, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const professions = [
  "Construction",
  "Hospitality",
  "Cleaning",
  "Electrical",
  "Transport",
  "Security",
  "Driving",
  "Agriculture",
  "Other",
];

const initial: ActionResult = { ok: true };

export default function PostJobForm({
  f,
  compact = false,
  employers,
}: {
  f: Dict["employerDash"]["postJobForm"];
  compact?: boolean;
  employers?: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(postJob, initial);
  const grid = compact
    ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    : "grid gap-5 sm:grid-cols-2";

  return (
    <form action={formAction} className={compact ? "p-5" : "max-w-3xl rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8"}>
      <div className={grid}>
        <label className={`block ${compact ? "sm:col-span-2 lg:col-span-1" : "sm:col-span-2"}`}>
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.jobTitle} *
          </span>
          <input name="title" required className={inputCls} placeholder="e.g. Construction Worker" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.profession} *
          </span>
          <select name="profession" required className={inputCls} defaultValue="">
            <option value="" disabled>
              Select
            </option>
            {professions.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.department}
          </span>
          <select name="department" className={inputCls} defaultValue="">
            <option value="" disabled>
              {f.selectDepartment}
            </option>
            {professions.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.location}
          </span>
          <input name="location" className={inputCls} defaultValue="Axum" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.requiredWorkers}
          </span>
          <input name="requiredWorkers" type="number" min={1} className={inputCls} defaultValue={10} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.experienceReq}
          </span>
          <input name="experienceReq" type="number" min={0} className={inputCls} placeholder="e.g. 2" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.workingHours}
          </span>
          <input name="workingHours" className={inputCls} placeholder="e.g. 8:00 - 17:00" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.employmentType}
          </span>
          <select name="employmentType" className={inputCls} defaultValue="">
            <option value="" disabled>—</option>
            <option value="FULL_TIME">{f.fullTime}</option>
            <option value="PART_TIME">{f.partTime}</option>
            <option value="TEMPORARY">{f.temporary}</option>
            <option value="CONTRACT">{f.contract}</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.duration}
          </span>
          <input name="duration" className={inputCls} placeholder="e.g. 6 months" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.paymentFrequency}
          </span>
          <select name="paymentFrequency" className={inputCls} defaultValue="">
            <option value="" disabled>—</option>
            <option value="DAILY">{f.daily}</option>
            <option value="WEEKLY">{f.weekly}</option>
            <option value="MONTHLY">{f.monthly}</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.requiredSkills}
          </span>
          <input name="requiredSkills" className={inputCls} placeholder="e.g Masonry, Welding" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.educationReq}
          </span>
          <input name="educationReq" className={inputCls} placeholder="e.g. Primary / Secondary" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">
            {f.deadline}
          </span>
          <input name="deadline" type="date" className={inputCls} />
        </label>
        {employers && employers.length > 0 && (
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-stone-500">
              {f.selectEmployer} *
            </span>
            <select name="employerId" required className={inputCls} defaultValue="">
              <option value="" disabled>Select</option>
              {employers.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </label>
        )}
        <>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-stone-500">
              Salary Min (ETB)
            </span>
            <input name="salaryMin" type="number" min={0} className={inputCls} placeholder="8000" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-stone-500">
              Salary Max (ETB)
            </span>
            <input name="salaryMax" type="number" min={0} className={inputCls} placeholder="10000" />
          </label>
          <label className={`block ${compact ? "sm:col-span-2 lg:col-span-3" : "sm:col-span-2"}`}>
            <span className="mb-1 block text-xs font-semibold text-stone-500">
              Job Description
            </span>
            <textarea
              name="description"
              rows={compact ? 3 : 4}
              className={inputCls}
              placeholder="Describe the job duties, requirements..."
            />
          </label>
        </>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm font-semibold text-stone-600">
          <input type="radio" name="publish" value="publish" defaultChecked className="accent-emerald-700" />
          {f.publishNow}
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-stone-600">
          <input type="radio" name="publish" value="draft" className="accent-emerald-700" />
          {f.saveDraft}
        </label>
      </div>

      {state.error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
          {state.error}
        </p>
      )}

      <div className={`flex items-center gap-3 ${compact ? "mt-4" : "mt-6"}`}>
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60"
        >
          {pending ? "..." : f.submit}
        </button>
      </div>
    </form>
  );
}
