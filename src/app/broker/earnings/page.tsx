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
  getBrokerLeaderboard,
} from "@/lib/queries";

const statusStyle: Record<string, string> = {
  paid: "bg-brand-800 text-white",
  placed: "bg-brand-100 text-brand-700",
  hired: "bg-brand-600 text-white",
  inprocess: "bg-sky-100 text-sky-700",
  pending: "bg-gold-100 text-gold-700",
};

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, b, nav } = brokerShell(lang);
  const user = await getSessionUser();
  const earnings = user
    ? await getBrokerEarnings(user.id)
    : { total: 0, pending: 0, thisMonth: 0, received: 0, paidOut: 0, balance: 0 };
  const referrals = user ? await getBrokerReferrals(user.id) : [];
  const leaderboard = await getBrokerLeaderboard();

  const cards = [
    { label: b.totalEarnings, value: `ETB ${earnings.total.toLocaleString("en-US")}` },
    { label: b.thisMonth, value: `ETB ${earnings.thisMonth.toLocaleString("en-US")}` },
    { label: b.pending, value: `ETB ${earnings.pending.toLocaleString("en-US")}` },
    { label: t.ui.received, value: `ETB ${(earnings.received ?? 0).toLocaleString("en-US")}` },
    { label: t.ui.paidOut, value: `ETB ${(earnings.paidOut ?? 0).toLocaleString("en-US")}` },
    { label: t.ui.balance, value: `ETB ${(earnings.balance ?? 0).toLocaleString("en-US")}` },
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
            className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-semibold text-stone-500">{c.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-brand-950">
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
        <div className="mt-6 overflow-x-auto rounded-2xl border border-brand-100 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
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
                <tr key={r.id} className="transition hover:bg-brand-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4 font-semibold text-brand-950">
                    {r.worker}
                  </td>
                  <td className="px-5 py-4 text-stone-600">{r.jobTitle}</td>
                  <td className="px-5 py-4 text-stone-600">{r.employer}</td>
                  <td className="px-5 py-4 text-right font-bold text-brand-800">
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

      {leaderboard.length > 0 && (
        <div className="mt-6 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-extrabold text-brand-950">{t.ui.leaderboard}</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-brand-100 text-xs font-bold uppercase tracking-wide text-brand-800">
                  <th className="py-2 pr-4">{t.ui.rank}</th>
                  <th className="py-2 pr-4">{t.ui.leaderboard}</th>
                  <th className="py-2 pr-4 text-right">{t.ui.referrals}</th>
                  <th className="py-2 text-right">{t.ui.commission}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {leaderboard.slice(0, 10).map((r) => (
                  <tr key={r.id} className={r.id === user?.id ? "bg-gold-50/60" : ""}>
                    <td className="py-2.5 pr-4 font-black text-brand-700">{r.rank}</td>
                    <td className="py-2.5 pr-4">
                      <p className="font-semibold text-brand-950">{r.name}</p>
                      <p className="text-[11px] text-stone-400">{r.refCode}</p>
                    </td>
                    <td className="py-2.5 pr-4 text-right font-semibold text-stone-600">{r.referrals}</td>
                    <td className="py-2.5 text-right font-bold text-brand-800">
                      ETB {r.commission.toLocaleString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}
