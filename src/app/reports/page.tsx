export const instant = false;

import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import { verificationShell } from "@/lib/verification-shell";
import { supportStaffShell } from "@/lib/support-shell";
import AppShell from "@/components/app/AppShell";
import { Download, Printer } from "lucide-react";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getBrokersForReports, getReportData } from "@/lib/queries";

const inputCls =
  "rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500";

function shellFor(user: { role: string } | null, lang: Lang) {
  if (user?.role === "EMPLOYER") return employerShell(lang);
  if (user?.role === "BROKER") return brokerShell(lang);
  if (user?.role === "OFFICER") return verificationShell(lang);
  if (user?.role === "SUPPORT_STAFF") return supportStaffShell(lang);
  return workerShell(lang);
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
      <p className="text-2xl font-extrabold text-emerald-950">{value}</p>
      <p className="text-xs font-medium text-stone-500">{label}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 rounded-2xl border border-emerald-100 bg-white shadow-sm">
      <div className="border-b border-stone-100 px-5 py-4">
        <h2 className="font-bold text-emerald-950">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; broker?: string }>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const r = t.reports;
  const user = await getSessionUser();
  const { nav } = shellFor(user ?? null, lang);
  const sp = await searchParams;

  const from = sp.from ? new Date(sp.from) : undefined;
  const to = sp.to ? new Date(sp.to + "T23:59:59") : undefined;
  const brokerId = user?.role === "OFFICER" && sp.broker ? sp.broker : undefined;
  const brokers = user?.role === "OFFICER" ? await getBrokersForReports() : [];

  const d = user ? await getReportData(user, { from, to, brokerId }) : null;
  const qs = new URLSearchParams();
  if (sp.from) qs.set("from", sp.from);
  if (sp.to) qs.set("to", sp.to);
  if (brokerId) qs.set("broker", brokerId);
  const query = qs.toString() ? `?${qs.toString()}` : "";

  const maxStatus = d ? Math.max(1, ...d.statusGroups.map((g) => g.count)) : 1;
  const maxJob = d ? Math.max(1, ...d.topJobs.map((j) => j.count)) : 1;

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/reports"
      title={r.title}
      subtitle={r.subtitle}
      userRole={user?.role ?? ""}
    >
      {d && (
        <>
          {/* Filters + export */}
          <form method="get" className="mb-4 flex flex-wrap items-end gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-500">{r.fromDate}</span>
              <input type="date" name="from" defaultValue={sp.from} className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-500">{r.toDate}</span>
              <input type="date" name="to" defaultValue={sp.to} className={inputCls} />
            </label>
            {brokers.length > 0 && (
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-500">{r.broker}</span>
                <select name="broker" defaultValue={sp.broker ?? ""} className={inputCls}>
                  <option value="">{r.allBrokers}</option>
                  {brokers.map((b) => (
                    <option key={b.id} value={b.id}>{b.fullName}</option>
                  ))}
                </select>
              </label>
            )}
            <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-600">
              {r.applyFilters}
            </button>
            <div className="ml-auto flex gap-2">
              <a
                href={`/reports/export${query}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
              >
                <Download className="h-3.5 w-3.5" /> {r.exportCsv}
              </a>
              <Link
                href={`/reports/print${query}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50"
              >
                <Printer className="h-3.5 w-3.5" /> {r.print}
              </Link>
            </div>
          </form>

          {/* Overview stats */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label={r.totalJobs} value={d.jobs} />
            <StatCard label={r.openJobs} value={d.openJobs} />
            <StatCard label={r.totalApplications} value={d.applications} />
            <StatCard label={r.hired} value={d.hiredApps} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {d.workers !== null && <StatCard label={r.totalWorkers} value={d.workers} />}
            {d.employers !== null && <StatCard label={r.totalEmployers} value={d.employers} />}
            <StatCard label={r.verified} value={d.verifiedWorkers} />
            {d.pendingVerifications > 0 && (
              <StatCard label={r.pendingVerifications} value={d.pendingVerifications} />
            )}
          </div>

          {/* Monthly trend */}
          <Section title={r.monthlyTrend}>
            <div className="flex items-end gap-2">
              {d.monthlyTrend.map((m) => {
                const max = Math.max(1, ...d.monthlyTrend.map((x) => x.count));
                return (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-xs font-bold text-emerald-800">{m.count}</span>
                    <div
                      className="w-full rounded-t-lg bg-emerald-600"
                      style={{ height: `${Math.max(4, (m.count / max) * 120)}px` }}
                    />
                    <span className="text-[10px] text-stone-400">{m.month.slice(5)}/{m.month.slice(2, 4)}</span>
                  </div>
                );
              })}
            </div>
          </Section>

          {/* Worker & placement reports */}
          <Section title={`${r.placementReports} / ${r.workerReports}`}>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label={r.signedContracts} value={`${d.signedContracts} / ${d.contractsTotal}`} />
              <StatCard label={r.totalReferrals} value={d.totalReferrals} />
              <StatCard label={r.paidReferrals} value={d.paidReferrals} />
              <StatCard label={r.totalCommission} value={`${d.totalCommission.toLocaleString()} ETB`} />
            </div>
            {d.statusGroups.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-400">
                  {r.applicationsByStatus}
                </p>
                <div className="space-y-2">
                  {d.statusGroups.map((g) => (
                    <div key={g.status} className="flex items-center gap-3">
                      <span className="w-28 text-xs font-semibold text-stone-600">{g.status}</span>
                      <div className="h-3 flex-1 rounded-full bg-stone-100">
                        <div
                          className="h-3 rounded-full bg-emerald-600"
                          style={{ width: `${(g.count / maxStatus) * 100}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-xs font-bold text-emerald-800">{g.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Section>

          {/* Job reports */}
          <Section title={r.jobReports}>
            {d.topJobs.length === 0 ? (
              <p className="text-sm text-stone-400">{r.noData}</p>
            ) : (
              <div className="space-y-2">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-400">{r.topJobs}</p>
                {d.topJobs.map((j) => (
                  <div key={j.id} className="flex items-center gap-3">
                    <span className="w-56 truncate text-sm font-semibold text-emerald-950">{j.title}</span>
                    <span className="w-40 truncate text-xs text-stone-500">{j.employer}</span>
                    <div className="h-3 flex-1 rounded-full bg-stone-100">
                      <div
                        className="h-3 rounded-full bg-sky-600"
                        style={{ width: `${(j.count / maxJob) * 100}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-xs font-bold text-sky-800">{j.count}</span>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Referral detail */}
          {d.referralsDetail.length > 0 && (
            <Section title={r.referralsDetail}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-emerald-100 text-xs font-bold uppercase tracking-wide text-emerald-800">
                      <th className="py-2 pr-4">{r.refCode}</th>
                      <th className="py-2 pr-4">{r.worker}</th>
                      <th className="py-2 pr-4">{r.jobReports}</th>
                      <th className="py-2 pr-4">{r.broker}</th>
                      <th className="py-2 pr-4">{r.commissionReports}</th>
                      <th className="py-2 pr-4">{r.status}</th>
                      <th className="py-2">{r.date}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {d.referralsDetail.map((rf) => (
                      <tr key={rf.id}>
                        <td className="py-2.5 pr-4 font-mono text-xs font-bold text-emerald-800">{rf.refCode ?? "—"}</td>
                        <td className="py-2.5 pr-4 text-stone-700">{rf.worker}</td>
                        <td className="py-2.5 pr-4 text-stone-600">{rf.job}</td>
                        <td className="py-2.5 pr-4 text-stone-600">{rf.broker}</td>
                        <td className="py-2.5 pr-4 font-semibold text-emerald-900">{rf.commission.toLocaleString()} ETB</td>
                        <td className="py-2.5 pr-4">
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${rf.status === "PAID" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{rf.status}</span>
                        </td>
                        <td className="py-2.5 text-stone-500">{rf.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          {/* Commission & financial reports */}
          <Section title={`${r.commissionReports} / ${r.financialReports}`}>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label={r.paidAmount} value={`${d.paidAmount.toLocaleString()} ETB`} />
              <StatCard label={r.pendingAmount} value={`${d.pendingAmount.toLocaleString()} ETB`} />
            </div>
            {d.recentPayments.length > 0 && (
              <div className="mt-5 overflow-x-auto">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-400">{r.recentPayments}</p>
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-emerald-100 text-xs font-bold uppercase tracking-wide text-emerald-800">
                      <th className="py-2 pr-4">Description</th>
                      <th className="py-2 pr-4">Amount</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {d.recentPayments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 pr-4 text-stone-700">{p.description}</td>
                        <td className="py-2.5 pr-4 font-semibold text-emerald-900">{p.amount.toLocaleString()} ETB</td>
                        <td className="py-2.5 pr-4">
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${p.status === "PAID" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-stone-500">{p.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
        </>
      )}
    </AppShell>
  );
}
