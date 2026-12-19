export const instant = false;

import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { type Lang } from "@/lib/i18n";
import { employerShell } from "@/lib/employer-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import StatusForm from "@/components/employer/StatusForm";
import { getEmployerApplicants } from "@/lib/queries";
import type { ApplicationStatus } from "@/lib/worker-data";

const statusStyle: Record<ApplicationStatus, string> = {
  applied: "bg-stone-100 text-stone-600",
  active: "bg-emerald-100 text-emerald-700",
  interview: "bg-sky-100 text-sky-700",
  pending: "bg-amber-100 text-amber-700",
  shortlisted: "bg-violet-100 text-violet-700",
  hired: "bg-emerald-600 text-white",
  rejected: "bg-red-100 text-red-700",
};

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, e, nav } = employerShell(lang);
  const w = t.worker.statuses;
  const user = await getSessionUser();
  const applicants = user
    ? await getEmployerApplicants(user.id, "INTERVIEW")
    : [];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/employer/interviews"
      title={e.interview}
      subtitle={e.subtitle}
      userRole={t.register.employerTitle}
    >
      {applicants.length === 0 ? (
        <EmptyState title={e.interview} message="No candidates at interview stage." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">{e.applicant}</th>
                <th className="px-5 py-3.5">{e.postJobForm.jobTitle}</th>
                <th className="px-5 py-3.5">{e.experience}</th>
                <th className="px-5 py-3.5">{e.appliedOn}</th>
                <th className="px-5 py-3.5 text-right">{t.recruitment.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {applicants.map((a) => (
                <tr key={a.appId} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{a.id}</td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-emerald-950">{a.name}</p>
                    <p className="text-xs text-stone-400">{a.profession}</p>
                  </td>
                  <td className="px-5 py-4 text-stone-600">{a.jobTitle}</td>
                  <td className="px-5 py-4 text-stone-600">{a.experience}</td>
                  <td className="px-5 py-4 text-stone-500">{a.appliedOn}</td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[a.status]}`}>
                        {w[a.status]}
                      </span>
                      <StatusForm
                        appId={a.appId}
                        current={a.status}
                        statuses={w}
                        updateLabel={e.updateStatus}
                      />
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
