export const instant = false;

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { type Lang, dictionaries } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getBrokersForReports, getReportData } from "@/lib/queries";
import PrintButton from "@/components/agreements/PrintButton";

export default async function ReportsPrintPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; broker?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const r = t.reports;
  const sp = await searchParams;

  const from = sp.from ? new Date(sp.from) : undefined;
  const to = sp.to ? new Date(sp.to + "T23:59:59") : undefined;
  const brokerId = user.role === "OFFICER" && sp.broker ? sp.broker : undefined;
  const brokers = user.role === "OFFICER" ? await getBrokersForReports() : [];
  const d = await getReportData(user, { from, to, brokerId });
  const brokerName = brokers.find((b) => b.id === brokerId)?.fullName;

  const stats: [string, string][] = [
    [r.totalJobs, String(d.jobs)],
    [r.openJobs, String(d.openJobs)],
    [r.totalApplications, String(d.applications)],
    [r.hired, String(d.hiredApps)],
    [r.verified, String(d.verifiedWorkers)],
    [r.signedContracts, `${d.signedContracts}/${d.contractsTotal}`],
    [r.totalReferrals, String(d.totalReferrals)],
    [r.totalCommission, `${d.totalCommission.toLocaleString()} ETB`],
    [r.paidAmount, `${d.paidAmount.toLocaleString()} ETB`],
    [r.pendingAmount, `${d.pendingAmount.toLocaleString()} ETB`],
  ];

  return (
    <div className="mx-auto max-w-4xl bg-white p-8 text-stone-800 print:p-0">
      <div className="mb-6 flex items-start justify-between border-b-2 border-emerald-800 pb-4 print:hidden">
        <p className="text-sm text-stone-500">{r.title}</p>
        <PrintButton label={r.print} />
      </div>

      <header className="mb-8 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-emerald-950">DELALA–AXUM</h1>
        <p className="mt-1 text-sm font-semibold uppercase tracking-widest text-emerald-700">{r.title}</p>
        <p className="mt-1 text-xs text-stone-500">
          {sp.from || sp.to || brokerName
            ? `${sp.from ?? "…"} → ${sp.to ?? "…"}${brokerName ? ` · ${brokerName}` : ""}`
            : new Date().toLocaleDateString()}
        </p>
      </header>

      <section className="mb-6">
        <table className="w-full border-collapse text-sm">
          <tbody>
            {stats.map(([k, v]) => (
              <tr key={k} className="border-b border-stone-200">
                <td className="w-56 py-1.5 pr-4 font-semibold text-stone-500">{k}</td>
                <td className="py-1.5">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {d.statusGroups.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-800">{r.applicationsByStatus}</h2>
          <table className="w-full border-collapse text-sm">
            <tbody>
              {d.statusGroups.map((g) => (
                <tr key={g.status} className="border-b border-stone-200">
                  <td className="py-1.5 pr-4">{g.status}</td>
                  <td className="py-1.5">{g.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {d.monthlyTrend.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-800">{r.monthlyTrend}</h2>
          <table className="w-full border-collapse text-sm">
            <tbody>
              {d.monthlyTrend.map((m) => (
                <tr key={m.month} className="border-b border-stone-200">
                  <td className="py-1.5 pr-4">{m.month}</td>
                  <td className="py-1.5">{m.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {d.referralsDetail.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-800">{r.referralsDetail}</h2>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-300 text-left text-xs font-bold uppercase">
                <th className="py-1.5 pr-4">{r.refCode}</th>
                <th className="py-1.5 pr-4">{r.worker}</th>
                <th className="py-1.5 pr-4">{r.job}</th>
                <th className="py-1.5 pr-4">{r.broker}</th>
                <th className="py-1.5 pr-4">{r.commission}</th>
                <th className="py-1.5 pr-4">{r.status}</th>
                <th className="py-1.5">{r.date}</th>
              </tr>
            </thead>
            <tbody>
              {d.referralsDetail.map((rf) => (
                <tr key={rf.id} className="border-b border-stone-200">
                  <td className="py-1.5 pr-4 font-mono text-xs">{rf.refCode ?? "—"}</td>
                  <td className="py-1.5 pr-4">{rf.worker}</td>
                  <td className="py-1.5 pr-4">{rf.job}</td>
                  <td className="py-1.5 pr-4">{rf.broker}</td>
                  <td className="py-1.5 pr-4">{rf.commission.toLocaleString()} ETB</td>
                  <td className="py-1.5 pr-4">{rf.status}</td>
                  <td className="py-1.5">{rf.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {d.topJobs.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-800">{r.topJobs}</h2>
          <table className="w-full border-collapse text-sm">
            <tbody>
              {d.topJobs.map((j) => (
                <tr key={j.id} className="border-b border-stone-200">
                  <td className="py-1.5 pr-4">{j.title}</td>
                  <td className="py-1.5 pr-4 text-stone-500">{j.employer}</td>
                  <td className="py-1.5">{j.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {d.recentPayments.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-800">{r.recentPayments}</h2>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-300 text-left text-xs font-bold uppercase">
                <th className="py-1.5 pr-4">{r.paymentCode}</th>
                <th className="py-1.5 pr-4">{r.amount}</th>
                <th className="py-1.5 pr-4">{r.kind}</th>
                <th className="py-1.5 pr-4">{r.method}</th>
                <th className="py-1.5 pr-4">{r.status}</th>
                <th className="py-1.5">{r.date}</th>
              </tr>
            </thead>
            <tbody>
              {d.recentPayments.map((p) => (
                <tr key={p.id} className="border-b border-stone-200">
                  <td className="py-1.5 pr-4 font-mono text-xs">{p.paymentCode ?? "—"}</td>
                  <td className="py-1.5 pr-4">{p.amount.toLocaleString()} ETB</td>
                  <td className="py-1.5 pr-4">{p.kind ?? "—"}</td>
                  <td className="py-1.5 pr-4">{p.method ?? "—"}</td>
                  <td className="py-1.5 pr-4">{p.status}</td>
                  <td className="py-1.5">{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <footer className="border-t border-stone-200 pt-3 text-center text-[11px] text-stone-400">
        DELALA–Axum · Secure • Transparent • Reliable · Axum, Tigray, Ethiopia
      </footer>
    </div>
  );
}
