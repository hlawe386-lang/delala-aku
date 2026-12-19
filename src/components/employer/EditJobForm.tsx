"use client";

import { useActionState } from "react";
import { updateJob, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

const professions = [
  "Construction", "Hospitality", "Cleaning", "Electrical",
  "Transport", "Security", "Driving", "Agriculture", "Other",
];

export interface JobFormValues {
  title: string;
  profession: string;
  department: string;
  location: string;
  requiredWorkers: number;
  requiredSkills: string;
  educationReq: string;
  experienceReq: number;
  workingHours: string;
  employmentType: string;
  duration: string;
  paymentFrequency: string;
  salaryMin: number;
  salaryMax: number;
  deadline: string;
  description: string;
}

export default function EditJobForm({
  jobId,
  f,
  job,
}: {
  jobId: string;
  f: Dict["employerDash"]["postJobForm"];
  job: JobFormValues;
}) {
  const [state, formAction, pending] = useActionState(
    updateJob.bind(null, jobId),
    initial
  );

  return (
    <form action={formAction} className="max-w-3xl rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.jobTitle} *</span>
          <input name="title" required defaultValue={job.title} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.profession} *</span>
          <select name="profession" required defaultValue={job.profession} className={inputCls}>
            {professions.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.department}</span>
          <select name="department" defaultValue={job.department} className={inputCls}>
            <option value="">—</option>
            {professions.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.location}</span>
          <input name="location" defaultValue={job.location} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.requiredWorkers}</span>
          <input name="requiredWorkers" type="number" min={1} defaultValue={job.requiredWorkers || ""} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.experienceReq}</span>
          <input name="experienceReq" type="number" min={0} defaultValue={job.experienceReq || ""} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.workingHours}</span>
          <input name="workingHours" defaultValue={job.workingHours} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.employmentType}</span>
          <select name="employmentType" defaultValue={job.employmentType} className={inputCls}>
            <option value="">—</option>
            <option value="FULL_TIME">{f.fullTime}</option>
            <option value="PART_TIME">{f.partTime}</option>
            <option value="TEMPORARY">{f.temporary}</option>
            <option value="CONTRACT">{f.contract}</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.duration}</span>
          <input name="duration" defaultValue={job.duration} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.paymentFrequency}</span>
          <select name="paymentFrequency" defaultValue={job.paymentFrequency} className={inputCls}>
            <option value="">—</option>
            <option value="DAILY">{f.daily}</option>
            <option value="WEEKLY">{f.weekly}</option>
            <option value="MONTHLY">{f.monthly}</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.requiredSkills}</span>
          <input name="requiredSkills" defaultValue={job.requiredSkills} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.educationReq}</span>
          <input name="educationReq" defaultValue={job.educationReq} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">Salary Min (ETB)</span>
          <input name="salaryMin" type="number" min={0} defaultValue={job.salaryMin || ""} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">Salary Max (ETB)</span>
          <input name="salaryMax" type="number" min={0} defaultValue={job.salaryMax || ""} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{f.deadline}</span>
          <input name="deadline" type="date" defaultValue={job.deadline} className={inputCls} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold text-stone-500">Job Description</span>
          <textarea name="description" rows={4} defaultValue={job.description} className={inputCls} />
        </label>
      </div>

      {state.error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">{state.error}</p>
      )}
      {state.ok && !state.error && (
        <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">{f.saveChanges}</p>
      )}

      <div className="mt-6">
        <button type="submit" disabled={pending} className="rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60">
          {pending ? "..." : f.saveChanges}
        </button>
      </div>
    </form>
  );
}
