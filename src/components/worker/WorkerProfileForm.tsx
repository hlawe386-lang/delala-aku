"use client";

import { useActionState } from "react";
import { updateWorkerProfile, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

const idTypes = ["National ID", "Passport", "Driving License", "Kebele ID"];
const educations = [
  "No formal education", "Primary", "Secondary", "TVET / Diploma",
  "Bachelor", "Master", "Other",
];
const jobTypes = ["FULL_TIME", "PART_TIME", "TEMPORARY"];
const availOptions = ["FULL_TIME", "PART_TIME", "TEMPORARY", "IMMEDIATE"];

function toDateInput(d?: string | null) {
  return d ? d.slice(0, 10) : "";
}

export default function WorkerProfileForm({
  f,
  profile,
}: {
  f: Dict["register"];
  profile: {
    occupation: string;
    skills: string;
    location: string;
    experience: number;
    idNumber: string;
    idType: string;
    dob: string;
    gender: string;
    altPhone: string;
    address: string;
    kebele: string;
    education: string;
    expectedSalary: number;
    jobType: string;
    availability: string;
    availabilityDate: string;
    workHistory: string;
  };
}) {
  const [state, formAction, pending] = useActionState(updateWorkerProfile, initial);

  const lbl = "mb-1 block text-xs font-semibold text-stone-500";

  return (
    <form action={formAction} className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className={lbl}>{f.occupation}</span>
        <input name="occupation" defaultValue={profile.occupation} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.skills}</span>
        <input name="skills" defaultValue={profile.skills} className={inputCls} placeholder="Masonry, Carpentry, ..." />
      </label>
      <label className="block">
        <span className={lbl}>{f.location}</span>
        <input name="location" defaultValue={profile.location} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.experience}</span>
        <input name="experience" type="number" min={0} defaultValue={profile.experience || ""} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.idType}</span>
        <select name="idType" defaultValue={profile.idType} className={inputCls}>
          <option value="">—</option>
          {idTypes.map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <label className="block">
        <span className={lbl}>{f.idNumber}</span>
        <input name="idNumber" defaultValue={profile.idNumber} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.dob}</span>
        <input name="dob" type="date" defaultValue={toDateInput(profile.dob)} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.gender}</span>
        <select name="gender" defaultValue={profile.gender} className={inputCls}>
          <option value="">—</option>
          <option value="MALE">{f.male}</option>
          <option value="FEMALE">{f.female}</option>
        </select>
      </label>
      <label className="block">
        <span className={lbl}>{f.altPhone}</span>
        <input name="altPhone" defaultValue={profile.altPhone} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.homeAddress}</span>
        <input name="address" defaultValue={profile.address} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.kebele}</span>
        <input name="kebele" defaultValue={profile.kebele} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.education}</span>
        <select name="education" defaultValue={profile.education} className={inputCls}>
          <option value="">—</option>
          {educations.map((e) => <option key={e}>{e}</option>)}
        </select>
      </label>
      <label className="block">
        <span className={lbl}>{f.workHistory}</span>
        <textarea name="workHistory" rows={2} defaultValue={profile.workHistory} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.expectedSalary}</span>
        <input name="expectedSalary" type="number" min={0} defaultValue={profile.expectedSalary || ""} className={inputCls} />
      </label>
      <label className="block">
        <span className={lbl}>{f.jobType}</span>
        <select name="jobType" defaultValue={profile.jobType} className={inputCls}>
          <option value="">—</option>
          {jobTypes.map((j) => <option key={j} value={j}>{j === "FULL_TIME" ? f.fullTime : j === "PART_TIME" ? f.partTime : f.temporary}</option>)}
        </select>
      </label>
      <label className="block">
        <span className={lbl}>{f.availability}</span>
        <select name="availability" defaultValue={profile.availability} className={inputCls}>
          <option value="">—</option>
          {availOptions.map((a) => <option key={a} value={a}>{a === "IMMEDIATE" ? "Immediate" : a === "FULL_TIME" ? f.fullTime : a === "PART_TIME" ? f.partTime : f.temporary}</option>)}
        </select>
      </label>
      <label className="block">
        <span className={lbl}>{f.availabilityDate}</span>
        <input name="availabilityDate" type="date" defaultValue={toDateInput(profile.availabilityDate)} className={inputCls} />
      </label>

      <label className="block sm:col-span-2">
        <span className={lbl}>{f.photo} (image, max 5MB)</span>
        <input name="photo" type="file" accept="image/png,image/jpeg,image/webp" className="w-full text-sm text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-emerald-700" />
      </label>
      <label className="block sm:col-span-2">
        <span className={lbl}>{f.cv} (PDF/image, max 5MB)</span>
        <input name="cv" type="file" accept="image/*,application/pdf" className="w-full text-sm text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-emerald-700" />
      </label>

      {state.error && (
        <p className="sm:col-span-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
          {state.error}
        </p>
      )}
      {state.ok && !state.error && (
        <p className="sm:col-span-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
          Profile updated
        </p>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60"
        >
          {pending ? "..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
}
