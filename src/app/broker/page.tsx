export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import {
  Banknote,
  Bell,
  Briefcase,
  Building2,
  ChevronRight,
  FileSignature,
  Search,
  Send,
  TrendingUp,
  Users,
  UserSearch,
  Wallet,
  Zap,
} from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import { getSessionUser } from "@/lib/auth";
import {
  getBrokerActivity,
  getBrokerEarnings,
  getBrokerReferrals,
  getOpenJobs,
  getPlatformStats,
} from "@/lib/queries";

const statusStyle: Record<string, string> = {
  placed: "bg-brand-100 text-brand-700",
  hired: "bg-brand-600 text-white",
  inProcess: "bg-sky-100 text-sky-700",
  pending: "bg-gold-100 text-gold-700",
  paid: "bg-brand-800 text-white",
};

const feedIcon = {
  referral: Send,
  payment: Banknote,
} as const;

export default async function BrokerDashboard() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, b, nav } = brokerShell(lang);
  const user = await getSessionUser();
  const platform = await getPlatformStats();
  const jobs = (await getOpenJobs()).slice(0, 5);
  const referrals = user ? (await getBrokerReferrals(user.id)).slice(0, 5) : [];
  const earnings = user
    ? await getBrokerEarnings(user.id)
    : { total: 0, pending: 0, thisMonth: 0, received: 0, paidOut: 0, balance: 0 };
  const activity = user ? await getBrokerActivity(user.id) : [];
  const successPct =
    platform.applications > 0 ? Math.round((platform.placements / platform.applications) * 100) : 0;

  const statCards = [
    { icon: Users, value: String(platform.workers), key: "registered" },
    { icon: Building2, value: String(platform.employers), key: "employers" },
    { icon: UserSearch, value: String(platform.seekers), key: "seekers" },
    { icon: Zap, value: `${successPct}%`, key: "success" },
  ] as const;

  const etb = (n: number) => `ETB ${n.toLocaleString("en-US")}`;

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/broker"
      title={b.title}
      subtitle={b.subtitle}
      userName={user ? `${user.fullName}${user.brokerProfile?.brokerCode ? ` · ${user.brokerProfile.brokerCode}` : ""}` : "Broker"}
      userRole="Delala (Broker)"
    >
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(({ icon: Icon, value, key }) => (
          <div
            key={key}
            className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Icon className="h-4.5 w-4.5" />
            </span>
            <p className="mt-3 text-2xl font-extrabold text-brand-950">
              {value}
            </p>
            <p className="text-xs font-medium text-stone-500">
              {b.stats[key]}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* Available Jobs */}
          <section className="rounded-2xl border border-brand-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-brand-950">
                {b.availableJobs}
              </h2>
              <Link
                href="/broker/jobs"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-600"
              >
                {b.viewAll}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-stone-100">
              {jobs.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-stone-400">
                  {b.noReferrals}
                </p>
              )}
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-brand-50/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-950">
                      {job.title}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      {job.displayEmployer}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-xs text-stone-400 sm:inline">
                      {job.displayDate}
                    </span>
                    <Link
                      href={`/broker/referrals?job=${job.id}`}
                      className="rounded-lg bg-gold-400 px-4 py-1.5 text-xs font-bold text-brand-950 transition hover:bg-gold-300"
                    >
                      {b.apply}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Referrals & Placements */}
          <section className="rounded-2xl border border-brand-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-brand-950">{b.referralsTitle}</h2>
              <Link
                href="/broker/referrals"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-600"
              >
                {b.viewAll}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
                    <th className="px-5 py-3">#</th>
                    <th className="px-5 py-3">{b.jobTitle}</th>
                    <th className="px-5 py-3">{b.employer}</th>
                    <th className="px-5 py-3">{b.status}</th>
                    <th className="px-5 py-3">{b.date}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {referrals.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-sm text-stone-400">
                        {b.noReferrals}
                      </td>
                    </tr>
                  )}
                  {referrals.map((r) => (
                    <tr key={r.refId} className="transition hover:bg-brand-50/40">
                      <td className="px-5 py-4 text-stone-400">{r.id}</td>
                      <td className="px-5 py-4 font-semibold text-brand-950">
                        {r.jobTitle}
                      </td>
                      <td className="px-5 py-4 text-stone-600">{r.employer}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[r.statusKey]}`}
                        >
                          {b.statuses[r.statusKey as keyof typeof b.statuses]}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-stone-500">{r.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right rail */}
        <div className="space-y-6">
          {/* Commission */}
          <section className="overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm">
            <div className="bg-brand-700 px-5 py-4 text-white">
              <h2 className="flex items-center gap-2 font-bold">
                <Wallet className="h-4.5 w-4.5 text-gold-300" />
                {b.commission}
              </h2>
            </div>
            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between rounded-xl bg-brand-50 p-3">
                <span className="text-xs font-semibold text-stone-600">
                  {b.totalEarnings}
                </span>
                <span className="text-lg font-extrabold text-brand-800">
                  {etb(earnings.total)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-stone-50 p-3">
                <span className="text-xs font-semibold text-stone-600">
                  {b.thisMonth}
                </span>
                <span className="inline-flex items-center gap-1 text-lg font-extrabold text-brand-700">
                  <TrendingUp className="h-4 w-4 text-brand-500" />
                  {etb(earnings.thisMonth)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-gold-50 p-3">
                <span className="text-xs font-semibold text-stone-600">
                  {b.pending}
                </span>
                <span className="text-lg font-extrabold text-gold-600">
                  {etb(earnings.pending)}
                </span>
              </div>
              <Link
                href="/broker/earnings"
                className="mt-1 flex items-center justify-center gap-1 rounded-xl border border-brand-200 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-50"
              >
                {b.viewDetails}
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

          {/* Activity */}
          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-brand-950">{b.activity}</h2>
            <div className="mt-4 space-y-3">
              {activity.map((item) => {
                const Icon = feedIcon[item.kind];
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-lg bg-stone-50 p-3"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold leading-snug text-stone-700">
                        {item.text}
                      </p>
                      <p className="mt-0.5 text-[10px] text-stone-400">
                        {item.kind === "payment"
                          ? `${b.paymentProcessed}: ETB ${item.amount.toLocaleString("en-US")} · ${item.time}`
                          : `${b.myReferrals} · ${item.time}`}
                      </p>
                    </div>
                  </div>
                );
              })}
              {activity.length === 0 && (
                <p className="py-4 text-center text-sm text-stone-400">No activity yet</p>
              )}
            </div>
          </section>

          {/* Quick actions */}
          <section className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white shadow-sm">
            <h3 className="font-bold">{b.findWorkers}</h3>
            <p className="mt-1 text-xs text-brand-100/80">{b.subtitle}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[
                { icon: Search, label: b.findJobs },
                { icon: UserSearch, label: b.findWorkers },
                { icon: Send, label: b.myReferrals },
                { icon: Bell, label: t.worker.notifications },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-[11px] font-bold"
                >
                  <Icon className="h-4 w-4 shrink-0 text-gold-300" />
                  {label}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom tabs */}
      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { icon: Briefcase, label: b.findJobs, href: "/broker/jobs" },
          { icon: UserSearch, label: b.findWorkers, href: "/broker/workers" },
          { icon: FileSignature, label: b.contracts, href: "/broker/contracts" },
          { icon: Banknote, label: b.payments, href: "/broker/payments" },
        ].map(({ icon: Icon, label, href }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center justify-center gap-2 rounded-xl border border-brand-100 bg-white px-4 py-3 text-sm font-bold text-brand-800 shadow-sm transition hover:bg-brand-50"
          >
            <Icon className="h-4 w-4 text-gold-500" />
            {label}
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
