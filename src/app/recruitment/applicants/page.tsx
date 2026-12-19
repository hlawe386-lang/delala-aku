export const instant = false;

import { cookies } from "next/headers";
import { type Lang } from "@/lib/i18n";
import { recruitmentShell } from "@/lib/recruitment-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { getRecentApplicants } from "@/lib/queries";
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
  const { t, r, nav } = recruitmentShell(lang);
  const applicants = await getRecentApplicants();

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/recruitment/applicants"
      title={r.applicants}
      subtitle={r.subtitle}
      userRole={r.role}
    >
      {applicants.length === 0 ? (
        <EmptyState title={r.applicants} message={t.worker.comingSoon} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">{r.name}</th>
                <th className="px-5 py-3.5">{r.jobTitle}</th>
                <th className="px-5 py-3.5">{t.broker.employer}</th>
                <th className="px-5 py-3.5">{r.experience}</th>
                <th className="px-5 py-3.5">{r.appliedOn}</th>
                <th className="px-5 py-3.5 text-right">{r.status}</th>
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
                  <td className="px-5 py-4 text-stone-600">{a.employer}</td>
                  <td className="px-5 py-4 text-stone-600">{a.experience}</td>
                  <td className="px-5 py-4 text-stone-500">{a.appliedOn}</td>
                  <td className="px-5 py-4 text-right">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[a.status]}`}>
                      {t.worker.statuses[a.status]}
                    </span>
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
