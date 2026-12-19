export const instant = false;

import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { type Lang, dictionaries } from "@/lib/i18n";
import { employerShell } from "@/lib/employer-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { getEmployerPayments } from "@/lib/queries";
import ChapaPayButton from "@/components/payments/ChapaPayButton";

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const { e, nav } = employerShell(lang);
  const user = await getSessionUser();
  const payments = user ? await getEmployerPayments(user.id) : [];

  const totalPaid = payments.filter((p) => p.status === "PAID").reduce((s, p) => s + p.commission, 0);
  const totalPending = payments.filter((p) => p.status !== "PAID").reduce((s, p) => s + p.commission, 0);

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/employer/payments"
      title={e.payments}
      subtitle={e.subtitle}
      userRole={t.register.employerTitle}
    >
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-emerald-950">{payments.length}</p>
          <p className="text-xs font-medium text-stone-500">{t.commission.totalReferrals}</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-emerald-700">{totalPaid.toLocaleString()} ETB</p>
          <p className="text-xs font-medium text-stone-500">{t.reports.paidAmount}</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-amber-600">{totalPending.toLocaleString()} ETB</p>
          <p className="text-xs font-medium text-stone-500">{t.reports.pendingAmount}</p>
        </div>
      </div>

      {payments.length === 0 ? (
        <EmptyState title={e.payments} message={t.worker.comingSoon} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">{t.commission.worker}</th>
                <th className="px-5 py-3">{t.commission.jobTitle ?? "Job"}</th>
                <th className="px-5 py-3">Broker</th>
                <th className="px-5 py-3">{t.commission.date}</th>
                <th className="px-5 py-3 text-right">{t.commission.amount}</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {payments.map((p, i) => (
                <tr key={p.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-950">{p.worker}</td>
                  <td className="px-5 py-4 text-stone-600">{p.job}</td>
                  <td className="px-5 py-4 text-stone-600">{p.broker}</td>
                  <td className="px-5 py-4 text-stone-600">{p.date}</td>
                  <td className="px-5 py-4 text-right font-bold text-emerald-800">
                    {p.commission.toLocaleString()} ETB
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        p.status === "PAID"
                          ? "bg-emerald-800 text-white"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {p.status === "PAID" ? "Paid" : "Pending"}
                    </span>
                    {p.status !== "PAID" && (
                      <span className="ml-2">
                        <ChapaPayButton referralId={p.id} label="Pay" />
                      </span>
                    )}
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
