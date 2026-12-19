export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { getOpenJobs } from "@/lib/queries";

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, b, nav } = brokerShell(lang);
  const jobs = await getOpenJobs();

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/broker/jobs"
      title={b.findJobs}
      subtitle={b.subtitle}
      userRole="Delala (Broker)"
    >
      {jobs.length === 0 ? (
        <EmptyState title={b.findJobs} message={t.worker.comingSoon} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">{b.jobTitle}</th>
                <th className="px-5 py-3">{b.employer}</th>
                <th className="px-5 py-3">{t.matching.location}</th>
                <th className="px-5 py-3">Salary</th>
                <th className="px-5 py-3">{b.date}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {jobs.map((job, i) => (
                <tr key={job.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-950">
                    {job.title}
                    <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500">
                      {job.category ?? job.profession ?? "General"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-600">{job.displayEmployer}</td>
                  <td className="px-5 py-4 text-stone-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {job.location ?? "Axum"}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-semibold text-emerald-800">
                    {job.displaySalary}
                  </td>
                  <td className="px-5 py-4 text-stone-500">{job.displayDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-xs text-stone-400">
        <Link href="/broker/referrals" className="font-bold text-emerald-700">
          {b.submitReferral}
        </Link>{" "}
        — {b.myReferrals}
      </p>
    </AppShell>
  );
}
