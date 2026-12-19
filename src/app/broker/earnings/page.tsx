export const instant = false;

import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { type Lang } from "@/lib/i18n";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import {
  getBrokerEarnings,
  getBrokerReferrals,
} from "@/lib/queries";

const statusStyle: Record<string, string> = {
  paid: "bg-emerald-800 text-white",
  placed: "bg-emerald-100 text-emerald-700",
  hired: "bg-emerald-600 text-white",
  inprocess: "bg-sky-100 text-sky-700",
  pending: "bg-amber-100 text-amber-700",
};

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, b, nav } = brokerShell(lang);
  const user = await getSessionUser();
  const earnings = user
    ? await getBrokerEarnings(user.id)
    : { total: 0, pending: 0, thisMonth: 0 };
  const referrals = user ? await getBrokerReferrals(user.id) : [];

  const cards = [
    { label: b.totalEarnings, value: `ETB ${earnings.total.toLocaleString("en-US")}` },
    { label: b.thisMonth, value: `ETB ${earnings.thisMonth.toLocaleString("en-US")}` },
    { label: b.pending, value: `ETB ${earnings.pending.toLocaleString("en-US")}` },
  ];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/broker/earnings"
      title={b.earnings}
      subtitle={b.subtitle}
      userRole="Delala (Broker)"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-semibold text-stone-500">{c.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-emerald-950">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      {referrals.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={b.earnings} message={b.noReferrals} />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">{b.workerName}</th>
                <th className="px-5 py-3">{b.jobTitle}</th>
                <th className="px-5 py-3">{b.employer}</th>
                <th className="px-5 py-3 text-right">{b.commissionEarned}</th>
                <th className="px-5 py-3 text-right">{b.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {referrals.map((r, i) => (
                <tr key={r.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-950">
                    {r.worker}
                  </td>
                  <td className="px-5 py-4 text-stone-600">{r.jobTitle}</td>
                  <td className="px-5 py-4 text-stone-600">{r.employer}</td>
                  <td className="px-5 py-4 text-right font-bold text-emerald-800">
                    ETB {r.commission.toLocaleString("en-US")}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        statusStyle[r.statusKey] ?? "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {b.statuses[r.statusKey as keyof typeof b.statuses] ?? r.status}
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
