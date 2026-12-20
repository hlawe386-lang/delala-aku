export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import {
  Banknote,
  ChevronRight,
  HandCoins,
  Percent,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { toolsShell } from "@/lib/tools-shell";
import AppShell from "@/components/app/AppShell";
import CommissionCalc from "@/components/tools/CommissionCalc";
import AdjustmentForm from "@/components/tools/AdjustmentForm";
import { getSessionUser } from "@/lib/auth";
import { markReferralPaid, markPaymentPayout, processPayoutRequest, updatePaymentStatus } from "@/app/actions";
import ChapaPayButton from "@/components/payments/ChapaPayButton";
import {
  getAllReferrals,
  getBrokerOptions,
  getCommissionStats,
  getPaymentHistory,
  getPaymentsLedger,
  getPendingPayoutRequests,
  getWeeklyCommission,
} from "@/lib/queries";

const etb = (n: number) => `ETB ${n.toLocaleString("en-US")}`;

function parseDate(v: string | undefined): Date | undefined {
  if (!v) return undefined;
  const d = new Date(v);
  return isNaN(d.getTime()) ? undefined : d;
}

const statusStyle: Record<string, string> = {
  PAID: "bg-brand-100 text-brand-700",
  PENDING: "bg-gold-100 text-gold-700",
  DUE: "bg-sky-100 text-sky-700",
  PARTIAL: "bg-violet-100 text-violet-700",
  DISPUTED: "bg-red-100 text-red-700",
  REFUNDED: "bg-stone-200 text-stone-600",
  CANCELLED: "bg-stone-200 text-stone-500",
};

export default async function CommissionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, c, nav } = toolsShell(lang);
  const user = await getSessionUser();
  const isBroker = user?.role === "BROKER";
  const isOfficer = user?.role === "OFFICER";
  const scope = isBroker ? user.id : undefined;

  const sp = await searchParams;
  const str = (k: string) => {
    const v = sp[k];
    return typeof v === "string" ? v : undefined;
  };
  const fBroker = isOfficer ? str("broker") || undefined : undefined;
  const fStatus = str("status") || undefined;
  const fKind = str("kind") || undefined;
  const fFrom = parseDate(str("from"));
  const fTo = parseDate(str("to"));

  const [stats, referrals, payments, weekly, ledger, brokerOptions, payoutReqs] = await Promise.all([
    getCommissionStats(scope),
    getAllReferrals(scope),
    getPaymentHistory(scope),
    getWeeklyCommission(scope),
    getPaymentsLedger({
      brokerId: scope ?? fBroker,
      status: fStatus,
      kind: fKind,
      from: fFrom,
      to: fTo,
    }),
    isOfficer ? getBrokerOptions() : Promise.resolve([]),
    isOfficer ? getPendingPayoutRequests() : Promise.resolve([]),
  ]);
  referrals.splice(8);
  const maxWeek = Math.max(...weekly, 1);

  const statCards = [
    { icon: Users, value: String(stats.totalReferrals), key: "totalReferrals" },
    { icon: Wallet, value: etb(stats.totalCommission), key: "totalCommission" },
    { icon: Banknote, value: etb(stats.pendingPayment), key: "pendingPayment" },
    { icon: HandCoins, value: etb(stats.paidCommission), key: "paidCommission" },
  ] as const;

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/commissions"
      title={c.title}
      subtitle={c.subtitle}
      userName="Daniel Gebresilassie"
      userRole={t.recruitment.role}
    >
      {sp.paid === "1" && (
        <div className="mb-4 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700">
          Payment confirmed — commission marked as paid.
        </div>
      )}
      {sp.paid === "failed" && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          Payment was not completed or could not be verified. No charges were recorded.
        </div>
      )}
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {statCards.map(({ icon: Icon, value, key }) => (
          <div
            key={key}
            className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Icon className="h-4.5 w-4.5" />
            </span>
            <p className="mt-3 text-lg font-extrabold text-brand-950">
              {value}
            </p>
            <p className="text-[10px] font-medium leading-tight text-stone-500">
              {c[key]}
            </p>
          </div>
        ))}
        <div className="flex items-center justify-center rounded-2xl bg-brand-700 p-4 text-white shadow-sm">
          <div className="text-center">
            <Percent className="mx-auto h-5 w-5 text-gold-300" />
            <p className="mt-1 text-2xl font-extrabold">10%</p>
            <p className="text-[10px] font-medium text-brand-100">
              {c.commissionRate}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* Commission summary */}
          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-brand-950">
                {c.commissionSummary}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-700">
                <TrendingUp className="h-3 w-3" />
                {etb(stats.totalCommission)}
              </span>
            </div>
            <div className="mt-4 flex h-28 items-end gap-2">
              {weekly.map((v, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[9px] font-bold text-brand-700">
                    {v > 0 ? etb(v) : ""}
                  </span>
                  <span
                    className="w-full rounded-t bg-gradient-to-t from-brand-600 to-gold-400"
                    style={{ height: `${Math.max(4, (v / maxWeek) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[10px] font-semibold text-stone-400">
              <span>7 days ago</span>
              <span>Today</span>
            </div>
          </section>

          {/* Recent referrals & commission */}
          <section className="overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-brand-950">
                {c.recentReferrals}
              </h2>
              <Link
                href="/broker/referrals"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-700"
              >
                {c.viewAll}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
                    <th className="px-5 py-3">#</th>
                    <th className="px-5 py-3">{c.jobTitle}</th>
                    <th className="px-5 py-3">{c.worker}</th>
                    <th className="px-5 py-3">{c.employer}</th>
                    <th className="px-5 py-3">{c.commission}</th>
                    <th className="px-5 py-3 text-right">{c.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {referrals.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-sm text-stone-400">
                        No referrals yet
                      </td>
                    </tr>
                  )}
                  {referrals.map((row) => (
                    <tr key={row.refId} className="transition hover:bg-brand-50/40">
                      <td className="px-5 py-4 text-stone-400">{row.id}</td>
                      <td className="px-5 py-4 font-semibold text-brand-950">
                        {row.jobTitle}
                      </td>
                      <td className="px-5 py-4 text-stone-600">{row.worker}</td>
                      <td className="px-5 py-4 text-stone-600">
                        {row.employer}
                      </td>
                      <td className="px-5 py-4 font-bold text-brand-800">
                        {etb(row.commission)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                              row.paid
                                ? "bg-brand-100 text-brand-700"
                                : "bg-gold-100 text-gold-700"
                            }`}
                          >
                            {row.paid ? c.paid : c.pending}
                          </span>
                          {(isOfficer || user?.role === "EMPLOYER") && !row.paid && (
                            <ChapaPayButton referralId={row.refId} />
                          )}
                          {isOfficer && !row.paid && (
                            <details className="relative">
                              <summary className="cursor-pointer list-none rounded-lg bg-brand-700 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-brand-600">
                                {c.confirmPayment}
                              </summary>
                              <form
                                action={markReferralPaid.bind(null, row.refId)}
                                className="absolute right-0 top-8 z-10 w-64 space-y-2 rounded-xl border border-stone-200 bg-white p-3 text-left shadow-lg"
                              >
                                <select name="paymentMethod" className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-xs">
                                  <option value="">{c.method}…</option>
                                  <option value="CASH">Cash</option>
                                  <option value="TELEBIRR">Telebirr</option>
                                  <option value="BANK">Bank Transfer</option>
                                  <option value="CHEQUE">Cheque</option>
                                </select>
                                <input name="txnRef" placeholder={c.txnRef} className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-xs" />
                                <input name="payerName" placeholder={c.payer} className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-xs" />
                                <input name="amount" type="number" step="0.01" placeholder={`Amount (ETB, ≤ ${row.commission})`} className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-xs" />
                                <input name="evidence" type="file" accept="image/*,application/pdf" className="w-full text-[10px] text-stone-500" />
                                <button className="w-full rounded-lg bg-brand-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-brand-600">
                                  {c.confirmPayment}
                                </button>
                              </form>
                            </details>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right rail */}
        <div className="space-y-6">
          {/* Commission calculator */}
          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-brand-950">
              {c.commissionManagement}
            </h2>
            <CommissionCalc c={c} />
          </section>

          {/* Payment history */}
          <section className="overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm">
            <div className="border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-brand-950">
                {c.paymentHistory}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
                    <th className="px-5 py-3">{c.paymentCode}</th>
                    <th className="px-5 py-3">{c.date}</th>
                    <th className="px-5 py-3">{c.description}</th>
                    <th className="px-5 py-3">{c.kind}</th>
                    <th className="px-5 py-3">{c.amount}</th>
                    <th className="px-5 py-3 text-right">{c.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {payments.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-sm text-stone-400">
                        No payments yet
                      </td>
                    </tr>
                  )}
                  {payments.map((p) => (
                    <tr key={p.paymentId} className="transition hover:bg-brand-50/40">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-brand-800">{p.code}</td>
                      <td className="px-5 py-3.5 text-stone-600">{p.date}</td>
                      <td className="px-5 py-3.5 font-medium text-stone-700">
                        {p.description}
                        {p.evidenceUrl && (
                          <a href={p.evidenceUrl} target="_blank" rel="noreferrer" className="ml-2 text-[10px] font-bold text-brand-700 underline">
                            {c.evidence}
                          </a>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-stone-500">{p.kind}</td>
                      <td className="px-5 py-3.5 font-bold text-brand-800">
                        {p.amount}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle[p.status] ?? "bg-stone-100 text-stone-600"}`}>
                          {c.statuses[p.status as keyof typeof c.statuses] ?? p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* mini chart */}
            <div className="flex h-16 items-end gap-1.5 border-t border-stone-100 bg-stone-50/60 px-5 py-3">
              {weekly.map((v, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-brand-600 to-gold-400"
                  style={{ height: `${Math.max(6, (v / maxWeek) * 100)}%` }}
                />
              ))}
            </div>
          </section>

          <section className="flex items-center justify-between rounded-2xl border border-brand-100 bg-white px-5 py-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <UserCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-brand-950">
                  {t.broker.myReferrals}
                </p>
                <p className="text-xs text-stone-500">{c.subtitle}</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Transaction ledger */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 px-5 py-4">
          <h2 className="font-bold text-brand-950">{c.ledger}</h2>
          <div className="flex flex-wrap gap-2">
            {isBroker && (
              <Link href="/commissions/statement" className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500">
                {c.statement}
              </Link>
            )}
            <a
              href={`/commissions/export?${new URLSearchParams({ ...(fBroker ? { broker: fBroker } : {}), ...(fStatus ? { status: fStatus } : {}), ...(fKind ? { kind: fKind } : {}), ...(str("from") ? { from: str("from")! } : {}), ...(str("to") ? { to: str("to")! } : {}) }).toString()}`}
              className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-600"
            >
              {c.exportCsv}
            </a>
          </div>
        </div>

        {/* Filters */}
        <form method="get" action="/commissions" className="flex flex-wrap items-end gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
          <p className="w-full text-xs font-bold uppercase tracking-wide text-brand-800">{c.filters}</p>
          {isOfficer && (
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-stone-500">{c.broker}</span>
              <select name="broker" defaultValue={fBroker ?? ""} className="rounded-lg border border-stone-200 px-3 py-2 text-sm">
                <option value="">All</option>
                {brokerOptions.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
          )}
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-stone-500">{c.from}</span>
            <input type="date" name="from" defaultValue={str("from") ?? ""} className="rounded-lg border border-stone-200 px-3 py-2 text-sm" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-stone-500">{c.to}</span>
            <input type="date" name="to" defaultValue={str("to") ?? ""} className="rounded-lg border border-stone-200 px-3 py-2 text-sm" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-stone-500">{c.status}</span>
            <select name="status" defaultValue={fStatus ?? ""} className="rounded-lg border border-stone-200 px-3 py-2 text-sm">
              <option value="">{c.allStatuses}</option>
              {Object.entries(c.statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-stone-500">{c.kind}</span>
            <select name="kind" defaultValue={fKind ?? ""} className="rounded-lg border border-stone-200 px-3 py-2 text-sm">
              <option value="">{c.allKinds}</option>
              <option value="COMMISSION">{c.commissionKind}</option>
              <option value="REFUND">{c.refundKind}</option>
              <option value="ADJUSTMENT">{c.adjustmentKind}</option>
            </select>
          </label>
          <button type="submit" className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600">{c.apply}</button>
          <Link href="/commissions" className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-bold text-stone-600 hover:bg-white">{c.reset}</Link>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
                <th className="px-5 py-3">{c.paymentCode}</th>
                <th className="px-5 py-3">{c.date}</th>
                {isOfficer && <th className="px-5 py-3">{c.broker}</th>}
                <th className="px-5 py-3">{c.description}</th>
                <th className="px-5 py-3">{c.kind}</th>
                <th className="px-5 py-3">{c.method}</th>
                <th className="px-5 py-3">{c.txnRef}</th>
                <th className="px-5 py-3">{c.amount}</th>
                <th className="px-5 py-3 text-right">{c.status}</th>
                {isOfficer && <th className="px-5 py-3 text-right">{c.action}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {ledger.length === 0 && (
                <tr><td colSpan={isOfficer ? 11 : 9} className="px-5 py-8 text-center text-sm text-stone-400">—</td></tr>
              )}
              {ledger.map((p) => (
                <tr key={p.id} className="transition hover:bg-brand-50/40">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-brand-800">{p.code}</td>
                  <td className="px-5 py-3.5 text-stone-600">{p.date}</td>
                  {isOfficer && <td className="px-5 py-3.5 text-stone-600">{p.broker}</td>}
                  <td className="px-5 py-3.5 font-medium text-stone-700">
                    {p.description}
                    {p.evidenceUrl && (
                      <a href={p.evidenceUrl} target="_blank" rel="noreferrer" className="ml-2 text-[10px] font-bold text-brand-700 underline">{c.evidence}</a>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-stone-500">{p.kind}</td>
                  <td className="px-5 py-3.5 text-stone-500">{p.method}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-stone-500">{p.txnRef}</td>
                  <td className={`px-5 py-3.5 font-bold ${p.amount < 0 ? "text-red-600" : "text-brand-800"}`}>
                    {etb(p.amount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle[p.status] ?? "bg-stone-100 text-stone-600"}`}>
                      {c.statuses[p.status as keyof typeof c.statuses] ?? p.status}
                    </span>
                  </td>
                  {isOfficer && (
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col items-end gap-1.5">
                        <form action={updatePaymentStatus.bind(null, p.id)} className="flex items-center justify-end gap-1.5">
                          <select name="status" defaultValue={p.status} className="rounded-lg border border-stone-200 px-2 py-1 text-[11px]">
                            {Object.keys(c.statuses).map((s) => <option key={s} value={s}>{c.statuses[s as keyof typeof c.statuses]}</option>)}
                          </select>
                          <button type="submit" className="rounded-lg bg-stone-700 px-2 py-1 text-[10px] font-bold text-white hover:bg-stone-600">{c.apply}</button>
                        </form>
                        {p.status === "PAID" && p.kind === "COMMISSION" && (
                          p.payoutStatus === "PAID_OUT" ? (
                            <div className="flex items-center gap-1.5">
                              <span className="rounded-full bg-brand-700 px-2 py-0.5 text-[10px] font-bold text-white">
                                {t.ui.paidOut}{p.payoutAt ? ` · ${p.payoutAt}` : ""}
                              </span>
                              <form action={markPaymentPayout.bind(null, p.id)}>
                                <input type="hidden" name="op" value="undo" />
                                <button className="text-[10px] font-bold text-stone-400 underline hover:text-red-500">
                                  {t.ui.undoPayout}
                                </button>
                              </form>
                            </div>
                          ) : (
                            <details className="relative">
                              <summary className="cursor-pointer list-none rounded-lg bg-gold-400 px-2.5 py-1 text-[10px] font-bold text-brand-950 transition hover:bg-gold-300">
                                {t.ui.markPaidOut}
                              </summary>
                              <form
                                action={markPaymentPayout.bind(null, p.id)}
                                className="absolute right-0 top-7 z-10 w-56 space-y-2 rounded-xl border border-stone-200 bg-white p-3 text-left shadow-lg"
                              >
                                <select name="payoutMethod" className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-xs">
                                  <option value="">{t.ui.payoutMethod}…</option>
                                  <option value="CASH">Cash</option>
                                  <option value="TELEBIRR">Telebirr</option>
                                  <option value="BANK">Bank Transfer</option>
                                </select>
                                <input name="payoutNote" placeholder={t.ui.payoutNote} className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-xs" />
                                <button className="w-full rounded-lg bg-brand-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-brand-600">
                                  {t.ui.markPaidOut}
                                </button>
                              </form>
                            </details>
                          )
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Officer payout requests */}
      {isOfficer && payoutReqs.length > 0 && (
        <section className="mt-6 rounded-2xl border border-gold-200 bg-gold-50/40 p-6 shadow-sm">
          <h2 className="font-bold text-brand-950">{t.ui.payoutRequests}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-brand-100 text-xs font-bold uppercase tracking-wide text-brand-800">
                  <th className="py-2 pr-4">{c.broker}</th>
                  <th className="py-2 pr-4">{t.ui.amount ?? "Amount"}</th>
                  <th className="py-2 pr-4">{t.ui.payoutMethod}</th>
                  <th className="py-2 pr-4">{t.ui.payoutAccount}</th>
                  <th className="py-2 pr-4">{c.date}</th>
                  <th className="py-2 text-right">{c.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {payoutReqs.map((r) => (
                  <tr key={r.id} className="transition hover:bg-white/60">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-brand-950">{r.broker}</p>
                      <p className="text-[11px] text-stone-400">{r.phone}</p>
                    </td>
                    <td className="py-3 pr-4 font-bold text-brand-800">ETB {r.amount.toLocaleString("en-US")}</td>
                    <td className="py-3 pr-4 text-stone-600">{r.method ?? "—"}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-stone-500">{r.account ?? "—"}</td>
                    <td className="py-3 pr-4 text-stone-500">{r.requestedAt}</td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <form action={processPayoutRequest.bind(null, r.id)} className="flex items-center gap-1">
                          <input name="note" placeholder={t.ui.payoutNote} className="w-28 rounded-lg border border-stone-200 px-2 py-1 text-[11px]" />
                          <button name="op" value="approve" className="rounded-lg bg-brand-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-brand-600">
                            {t.ui.approvePayout}
                          </button>
                          <button name="op" value="reject" className="rounded-lg border border-red-200 px-2.5 py-1 text-[11px] font-bold text-red-600 hover:bg-red-50">
                            {t.ui.rejectPayout}
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Officer adjustment / refund */}
      {isOfficer && (
        <section className="mt-6 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-brand-950">{c.adjust}</h2>
          <p className="mt-1 text-xs text-stone-500">{c.adjustDesc}</p>
          <div className="mt-4">
            <AdjustmentForm brokers={brokerOptions} c={c} />
          </div>
        </section>
      )}
    </AppShell>
  );
}
