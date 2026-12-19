export const instant = false;

import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { type Lang } from "@/lib/i18n";
import { employerShell } from "@/lib/employer-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import Link from "next/link";
import { getEmployerJobs } from "@/lib/queries";
import JobActions from "@/components/employer/JobActions";

const statusStyle: Record<string, string> = {
  OPEN: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-stone-100 text-stone-600",
  DRAFT: "bg-amber-100 text-amber-700",
  FILLED: "bg-sky-100 text-sky-700",
  ARCHIVED: "bg-stone-200 text-stone-500",
};

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, e, nav } = employerShell(lang);
  const user = await getSessionUser();
  const jobs = user ? await getEmployerJobs(user.id) : [];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/employer/jobs"
      title={e.manageJobs}
      subtitle={e.subtitle}
      userRole="Employer"
    >
      {jobs.length === 0 ? (
        <EmptyState title={e.manageJobs} message={t.worker.comingSoon} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">{e.postJobForm.jobTitle}</th>
                <th className="px-5 py-3">{e.postJobForm.location}</th>
                <th className="px-5 py-3">Salary</th>
                <th className="px-5 py-3">{e.postJobForm.deadline}</th>
                <th className="px-5 py-3 text-right">{e.stats.applicants}</th>
                <th className="px-5 py-3 text-right">{t.recruitment.status}</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {jobs.map((job, i) => (
                <tr key={job.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-950">
                    {job.title}
                    {job.jobNumber && (
                      <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[10px] font-bold text-stone-500">
                        {job.jobNumber}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-stone-600">{job.location}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-800">
                    {job.salary}
                  </td>
                  <td className="px-5 py-4 text-stone-500">{job.deadline}</td>
                  <td className="px-5 py-4 text-right font-bold text-emerald-800">
                    {job.applicants}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        statusStyle[job.status] ?? "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col items-end gap-1.5">
                      <Link
                        href={`/employer/jobs/${job.id}/edit`}
                        className="text-[11px] font-bold text-emerald-700 underline"
                      >
                        {e.postJobForm.edit}
                      </Link>
                      <JobActions jobId={job.id} status={job.status} f={e.postJobForm} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
