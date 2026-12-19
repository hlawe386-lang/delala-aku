export const instant = false;

import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { type Lang } from "@/lib/i18n";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { getBrokerPayments } from "@/lib/queries";

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, b, nav } = brokerShell(lang);
  const user = await getSessionUser();
  const payments = user ? await getBrokerPayments(user.id) : [];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/broker/payments"
      title={b.payments}
      subtitle={b.subtitle}
      userRole="Delala (Broker)"
    >
      {payments.length === 0 ? (
        <EmptyState title={b.payments} message={b.noReferrals} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">{t.commission.date}</th>
                <th className="px-5 py-3">{t.commission.description}</th>
                <th className="px-5 py-3 text-right">{t.commission.amount}</th>
                <th className="px-5 py-3 text-right">{b.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {payments.map((p, i) => (
                <tr key={p.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4 text-stone-600">{p.date}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-950">
                    {p.description}
                  </td>
                  <td className="px-5 py-4 text-right font-bold text-emerald-800">
                    {p.amount}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        p.status === "paid"
                          ? "bg-emerald-800 text-white"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {p.status === "paid" ? "Paid" : "Pending"}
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
