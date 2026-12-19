export const instant = false;

import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { type Lang } from "@/lib/i18n";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { getBrokerContracts } from "@/lib/queries";

const statusStyle: Record<string, string> = {
  SIGNED: "bg-emerald-800 text-white",
  ISSUED: "bg-sky-100 text-sky-700",
  DRAFT: "bg-stone-100 text-stone-600",
};

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, b, nav } = brokerShell(lang);
  const user = await getSessionUser();
  const contracts = user ? await getBrokerContracts(user.id) : [];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/broker/contracts"
      title={b.contracts}
      subtitle={b.subtitle}
      userRole="Delala (Broker)"
    >
      {contracts.length === 0 ? (
        <EmptyState title={b.contracts} message={b.noReferrals} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">{b.workerName}</th>
                <th className="px-5 py-3">{b.jobTitle}</th>
                <th className="px-5 py-3">{b.status}</th>
                <th className="px-5 py-3">{b.date}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {contracts.map((c, i) => (
                <tr key={c.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-950">
                    {c.worker}
                  </td>
                  <td className="px-5 py-4 text-stone-600">{c.jobTitle}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        statusStyle[c.status] ?? "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-500">{c.signedAt ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
