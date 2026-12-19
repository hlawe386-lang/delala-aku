export const instant = false;

import { cookies } from "next/headers";
import { type Lang, dictionaries } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getCommissionStatement } from "@/lib/queries";
import PrintButton from "@/components/app/PrintButton";

export default async function StatementPage({
  searchParams,
}: {
  searchParams: Promise<{ broker?: string }>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const c = t.commission;
  const user = await getSessionUser();
  const { broker } = await searchParams;

  const brokerId = user?.role === "OFFICER" ? broker : user?.role === "BROKER" ? user.id : null;
  if (!brokerId) {
    return <div className="p-10 text-center text-sm text-stone-500">Not authorized.</div>;
  }
  const s = await getCommissionStatement(brokerId);
  const etb = (n: number) => `${n.toLocaleString("en-US")} ETB`;

  return (
    <div className="mx-auto max-w-3xl bg-white p-8 text-stone-800 print:p-0">
      <div className="flex items-start justify-between border-b-2 border-emerald-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-950">DELALA–AXUM</h1>
          <p className="text-xs text-stone-500">{t.tagline}</p>
        </div>
        <div className="text-right">
          <h2 className="text-lg font-bold">{c.statement}</h2>
          <p className="text-xs text-stone-500">{s.generated}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-xs font-bold uppercase text-stone-400">{c.broker}</p>
          <p className="font-bold">{s.brokerName}</p>
          {s.brokerCode && <p className="font-mono text-xs text-stone-500">{s.brokerCode}</p>}
        </div>
        <div className="text-right">
          <p className="text-xs font-bold uppercase text-stone-400">{c.totalReferrals}</p>
          <p className="font-bold">{s.totalReferrals}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        {[
          { label: c.totalCommission, value: etb(s.totalCommission) },
          { label: c.paidCommission, value: etb(s.totalPaid) },
          { label: c.pendingPayment, value: etb(s.totalPending) },
        ].map((k) => (
          <div key={k.label} className="rounded-lg border border-stone-200 p-3">
            <p className="text-lg font-extrabold text-emerald-900">{k.value}</p>
            <p className="text-[10px] font-semibold text-stone-500">{k.label}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-6 font-bold text-emerald-950">{c.ledger}</h3>
      <table className="mt-2 w-full text-left text-xs">
        <thead>
          <tr className="border-b border-stone-300 text-[10px] font-bold uppercase text-stone-500">
            <th className="py-2">{c.paymentCode}</th>
            <th>{c.date}</th>
            <th>{c.description}</th>
            <th>{c.kind}</th>
            <th>{c.method}</th>
            <th className="text-right">{c.amount}</th>
            <th className="text-right">{c.status}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {s.payments.map((p) => (
            <tr key={p.code}>
              <td className="py-1.5 font-mono font-bold">{p.code}</td>
              <td>{p.date}</td>
              <td>{p.description}</td>
              <td>{p.kind}</td>
              <td>{p.method}</td>
              <td className={`text-right font-bold ${p.amount < 0 ? "text-red-600" : ""}`}>{etb(p.amount)}</td>
              <td className="text-right">{c.statuses[p.status as keyof typeof c.statuses] ?? p.status}</td>
            </tr>
          ))}
          {s.payments.length === 0 && (
            <tr><td colSpan={7} className="py-4 text-center text-stone-400">—</td></tr>
          )}
        </tbody>
      </table>

      <div className="mt-8 flex gap-3 print:hidden">
        <a href="/commissions" className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-bold">← Back</a>
        <PrintButton label="Print / Save PDF" />
      </div>
    </div>
  );
}
