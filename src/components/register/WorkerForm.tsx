"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Upload } from "lucide-react";
import { registerWorker, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { Field, inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

const idTypes = ["National ID", "Passport", "Driving License", "Kebele ID"];
const educations = [
  "No formal education",
  "Primary",
  "Secondary",
  "TVET / Diploma",
  "Bachelor",
  "Master",
  "Other",
];

export default function WorkerForm({ t }: { t: Dict }) {
  const r = t.register;
  const [state, formAction, pending] = useActionState(registerWorker, initial);

  const uploadCls =
    "flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-stone-200 bg-stone-50 px-4 py-3 text-sm font-medium text-stone-500 transition hover:border-emerald-400 hover:text-emerald-700";

  return (
    <form action={formAction} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={r.fullName} required>
          <input name="fullName" required className={inputCls} placeholder="e.g. Fitsum Tesfay" />
        </Field>
        <Field label={r.phone} required>
          <input name="phone" required className={inputCls} placeholder="+251 9XX XXX XXX" />
        </Field>
        <Field label={r.password} required>
          <input name="password" type="password" required className={inputCls} />
        </Field>
        <Field label={r.email}>
          <input name="email" type="email" className={inputCls} placeholder="you@example.com" />
        </Field>
        <Field label={r.dob}>
          <input name="dob" type="date" className={inputCls} />
        </Field>
        <Field label={r.gender}>
          <select name="gender" className={inputCls} defaultValue="">
            <option value="" disabled>—</option>
            <option value="MALE">{r.male}</option>
            <option value="FEMALE">{r.female}</option>
          </select>
        </Field>
        <Field label={r.altPhone}>
          <input name="altPhone" className={inputCls} placeholder="+251 9XX XXX XXX" />
        </Field>
        <Field label={r.idType}>
          <select name="idType" className={inputCls} defaultValue="">
            <option value="" disabled>—</option>
            {idTypes.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
        <Field label={r.idNumber}>
          <input name="idNumber" className={inputCls} placeholder="ETH-XXXX-XXXX" />
        </Field>
        <Field label={r.homeAddress} className="sm:col-span-2">
          <input name="address" className={inputCls} placeholder="e.g. Ayder Kebele, Axum" />
        </Field>
        <Field label={r.kebele}>
          <input name="kebele" className={inputCls} placeholder="e.g. Ayder" />
        </Field>
        <Field label={r.occupation} required>
          <select name="occupation" required className={inputCls} defaultValue="">
            <option value="" disabled>{t.worker.jobCategory}</option>
            {["Construction", "Hospitality", "Cleaning", "Electrical", "Transport", "Agriculture", "Security", "Driving"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label={r.skills} className="sm:col-span-2">
          <input name="skills" className={inputCls} placeholder="e.g. Masonry, Carpentry, Welding" />
        </Field>
        <Field label={r.education}>
          <select name="education" className={inputCls} defaultValue="">
            <option value="" disabled>—</option>
            {educations.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </Field>
        <Field label={r.experience} required>
          <select name="experience" required className={inputCls} defaultValue="">
            <option value="" disabled>0 - 1</option>
            {["1", "3", "5", "10"].map((y) => (
              <option key={y} value={y}>{y}+ years</option>
            ))}
          </select>
        </Field>
        <Field label={r.workHistory} className="sm:col-span-2">
          <textarea name="workHistory" rows={2} className={inputCls} placeholder="e.g. Worked as mason at ABC Construction 2019-2023" />
        </Field>
        <Field label={r.expectedSalary}>
          <input name="expectedSalary" type="number" min={0} className={inputCls} placeholder="e.g. 8000" />
        </Field>
        <Field label={r.jobType}>
          <select name="jobType" className={inputCls} defaultValue="">
            <option value="" disabled>—</option>
            <option value="FULL_TIME">{r.fullTime}</option>
            <option value="PART_TIME">{r.partTime}</option>
            <option value="TEMPORARY">{r.temporary}</option>
          </select>
        </Field>
        <Field label={r.availability}>
          <select name="availability" className={inputCls} defaultValue="">
            <option value="" disabled>—</option>
            <option value="FULL_TIME">{r.fullTime}</option>
            <option value="PART_TIME">{r.partTime}</option>
            <option value="TEMPORARY">{r.temporary}</option>
            <option value="IMMEDIATE">Immediate</option>
          </select>
        </Field>
        <Field label={r.availabilityDate}>
          <input name="availabilityDate" type="date" className={inputCls} />
        </Field>
        <Field label={r.location} required>
          <select name="location" required className={inputCls} defaultValue="Axum">
            <option>Axum</option>
            <option>Mekelle</option>
            <option>Adigrat</option>
            <option>Other</option>
          </select>
        </Field>
        <Field label={r.photo}>
          <label className={uploadCls}>
            <Upload className="h-4 w-4" />
            {r.upload}
            <input type="file" name="photo" accept="image/*" className="hidden" />
          </label>
        </Field>
        <Field label={r.cv}>
          <label className={uploadCls}>
            <Upload className="h-4 w-4" />
            {r.upload}
            <input type="file" name="cv" accept="image/*,application/pdf" className="hidden" />
          </label>
        </Field>
      </div>

      {state.error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
          {state.error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-emerald-700 px-8 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-600 disabled:opacity-60"
        >
          {pending ? "..." : r.submit}
        </button>
        <p className="text-xs text-stone-400">
          {r.haveAccount}{" "}
          <Link href="/login" className="font-semibold text-emerald-700">
            {r.login}
          </Link>
        </p>
      </div>
    </form>
  );
}
