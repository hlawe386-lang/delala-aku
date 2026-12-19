export const instant = false;

import { cookies } from "next/headers";
import { type Lang } from "@/lib/i18n";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import ReferralForm from "@/components/broker/ReferralForm";
import PlacementForm from "@/components/broker/PlacementForm";
import { getSessionUser } from "@/lib/auth";
import { getBrokerReferrals, getOpenJobs, getReferralWorkerOptions } from "@/lib/queries";

const statusStyle: Record<string, string> = {
  pending: "bg-gold-100 text-gold-700",
  inProcess: "bg-sky-100 text-sky-700",
  placed: "bg-brand-100 text-brand-700",
  hired: "bg-brand-600 text-white",
  paid: "bg-brand-800 text-white",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ job?: string }>;
}) {
  const { job: preselectJob } = await searchParams;
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, b, nav } = brokerShell(lang);
  const user = await getSessionUser();
  const referrals = user ? await getBrokerReferrals(user.id) : [];
  const jobs = user
    ? (await getOpenJobs()).map((j) => ({
        id: j.id,
        label: `${j.title} — ${j.displayEmployer}`,
      }))
    : [];
  const workers = user ? await getReferralWorkerOptions() : [];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/broker/referrals"
      title={b.myReferrals}
      subtitle={b.subtitle}
      userName={user?.fullName ?? "Broker"}
      userRole="Delala (Broker)"
    >
      <div className="space-y-6">
        {user?.role === "BROKER" && (
          <ReferralForm
            b={b}
            jobs={jobs}
            workers={workers}
            defaultJobId={preselectJob}
          />
        )}

        {referrals.length === 0 ? (
          <EmptyState title={b.myReferrals} message={b.noReferrals} />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-brand-100 bg-white shadow-sm">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
                  <th className="px-5 py-3.5">#</th>
                  <th className="px-5 py-3.5">{b.refCode}</th>
                  <th className="px-5 py-3.5">{b.worker}</th>
                  <th className="px-5 py-3.5">{b.jobTitle}</th>
                  <th className="px-5 py-3.5">{b.employer}</th>
                  <th className="px-5 py-3.5">{b.commissionEarned}</th>
                  <th className="px-5 py-3.5">{b.status}</th>
                  <th className="px-5 py-3.5">{b.placement}</th>
                  <th className="px-5 py-3.5">{b.date}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {referrals.map((r) => (
                  <tr key={r.refId} className="transition hover:bg-brand-50/40">
                    <td className="px-5 py-4 text-stone-400">{r.id}</td>
                    <td className="px-5 py-4 font-mono text-xs font-bold text-stone-500">
                      {r.refCode}
                    </td>
                    <td className="px-5 py-4 font-semibold text-brand-950">
                      {r.worker}
                    </td>
                    <td className="px-5 py-4 text-stone-700">{r.jobTitle}</td>
                    <td className="px-5 py-4 text-stone-600">{r.employer}</td>
                    <td className="px-5 py-4 font-bold text-brand-700">
                      ETB {r.commission.toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[r.statusKey]}`}
                      >
                        {b.statuses[r.statusKey as keyof typeof b.statuses]}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <PlacementForm referralId={r.refId} current={r.placementStatus} b={b} />
                        {r.interviewAt && (
                          <p className="text-[10px] font-semibold text-sky-600">
                            {b.interviewAt}: {r.interviewAt}
                          </p>
                        )}
                        {r.placedAt && (
                          <p className="text-[10px] font-semibold text-brand-600">
                            {b.placedOn}: {r.placedAt}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-stone-500">{r.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
