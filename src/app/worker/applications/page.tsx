export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import { FileSignature } from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { getSessionUser } from "@/lib/auth";
import { getMyApplications } from "@/lib/queries";
import StatusTimeline from "@/components/app/StatusTimeline";
import type { ApplicationStatus } from "@/lib/worker-data";

const timelineStatus: Record<ApplicationStatus, string> = {
  applied: "APPLIED",
  active: "APPLIED",
  pending: "APPLIED",
  shortlisted: "SHORTLISTED",
  interview: "INTERVIEW",
  hired: "HIRED",
  rejected: "REJECTED",
};

const statusStyle: Record<ApplicationStatus, string> = {
  applied: "bg-stone-100 text-stone-600",
  active: "bg-brand-100 text-brand-700",
  interview: "bg-sky-100 text-sky-700",
  pending: "bg-gold-100 text-gold-700",
  shortlisted: "bg-violet-100 text-violet-700",
  hired: "bg-brand-600 text-white",
  rejected: "bg-red-100 text-red-700",
};

export default async function WorkerApplicationsPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, w, nav } = workerShell(lang);
  const user = await getSessionUser();
  const apps = user ? await getMyApplications(user.id) : [];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/worker/applications"
      title={w.myApplicationsTitle}
      subtitle={w.subtitle}
      userName="Fitsum Tesfay"
      userRole={t.register.workerTitle}
    >
      {apps.length === 0 ? (
        <EmptyState title={w.myApplicationsTitle} message="You haven't applied to any jobs yet." />
      ) : (
      <div className="overflow-x-auto rounded-2xl border border-brand-100 bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
              <th className="px-5 py-3.5">{w.myApplicationsTitle}</th>
              <th className="px-5 py-3.5">{t.jobs.location}</th>
              <th className="px-5 py-3.5">{w.appliedOn}</th>
              <th className="px-5 py-3.5">{w.statuses.applied}</th>
              <th className="px-5 py-3.5 text-right">{w.viewContract}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {apps.map((app) => (
              <tr key={app.id} className="transition hover:bg-brand-50/40">
                <td className="px-5 py-4">
                  <p className="font-semibold text-brand-950">{app.title}</p>
                  <p className="text-xs text-stone-500">{app.employer}</p>
                </td>
                <td className="px-5 py-4 text-stone-600">{app.location ?? "Axum"}</td>
                <td className="px-5 py-4 text-stone-600">{app.appliedOn}</td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[app.status]}`}
                  >
                    {w.statuses[app.status]}
                  </span>
                  {app.rejectionReason && (
                    <p className="mt-1 max-w-[200px] text-[10px] text-red-500" title={app.rejectionReason}>
                      {app.rejectionReason}
                    </p>
                  )}
                  <StatusTimeline status={timelineStatus[app.status]} />
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    href="/worker/contracts"
                    className="inline-flex items-center gap-1 rounded-lg border border-brand-200 px-3 py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
                  >
                    <FileSignature className="h-3.5 w-3.5" />
                    {w.viewContract}
                  </Link>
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
