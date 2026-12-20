export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  Briefcase,
  CalendarClock,
  ChevronRight,
  FileSignature,
  FileText,
  HeartHandshake,
  PlusCircle,
  Search,
  Star,
  UserPlus,
  Users,
} from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { employerShell } from "@/lib/employer-shell";
import AppShell from "@/components/app/AppShell";
import PostJobForm from "@/components/employer/PostJobForm";
import StatusForm from "@/components/employer/StatusForm";
import { getSessionUser } from "@/lib/auth";
import {
  getEmployerActivity,
  getEmployerApplicants,
  getEmployerStats,
  getEmployerMonthlyApplications,
  getHiringStages,
} from "@/lib/queries";
import ApplicationsChart from "@/components/employer/ApplicationsChart";
import type { ApplicationStatus } from "@/lib/worker-data";

const statusStyle: Record<ApplicationStatus, string> = {
  applied: "bg-stone-100 text-stone-600",
  active: "bg-brand-100 text-brand-700",
  interview: "bg-sky-100 text-sky-700",
  pending: "bg-gold-100 text-gold-700",
  shortlisted: "bg-violet-100 text-violet-700",
  hired: "bg-brand-600 text-white",
  rejected: "bg-red-100 text-red-700",
};

const feedIcon = {
  applied: UserPlus,
  hired: HeartHandshake,
  shortlisted: Star,
  interview: CalendarClock,
  contract: FileSignature,
  update: Bell,
} as const;

export default async function EmployerDashboard() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, e, nav } = employerShell(lang);
  const f = e.postJobForm;
  const user = await getSessionUser();
  const stats = user ? await getEmployerStats(user.id) : { applicants: 0, openJobs: 0, hired: 0 };
  const applicants = user ? await getEmployerApplicants(user.id) : [];
  const hiringStages = user ? await getHiringStages(user.id) : [];
  const activity = user ? await getEmployerActivity(user.id) : [];
  const monthlyApps = user ? await getEmployerMonthlyApplications(user.id) : [];

  const hireRate =
    stats.applicants > 0 ? Math.round((stats.hired / stats.applicants) * 100) : 0;
  const hiringProgress = hiringStages[hiringStages.length - 1]?.pct ?? 0;

  const statCards = [
    { icon: Users, value: String(stats.applicants), key: "applicants", trend: null },
    { icon: Briefcase, value: String(stats.openJobs), key: "openJobs", trend: null },
    { icon: UserPlus, value: String(stats.hired), key: "hired", trend: null },
    { icon: HeartHandshake, value: `${hireRate}%`, key: "satisfaction", trend: null },
  ] as const;

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/employer"
      title={e.title}
      subtitle={e.subtitle}
      userName="Axum Construction PLC"
      userRole={t.register.employerTitle}
    >
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(({ icon: Icon, value, key, trend }) => (
          <div
            key={key}
            className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-4.5 w-4.5" />
              </span>
              {trend && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                  <ArrowUpRight className="h-3 w-3" />
                  {trend}
                </span>
              )}
            </div>
            <p className="mt-3 text-2xl font-extrabold text-brand-950">
              {value}
            </p>
            <p className="text-xs font-medium text-stone-500">
              {e.stats[key]}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          {/* Post a New Job */}
          <section className="rounded-2xl border border-brand-100 bg-white shadow-sm">
            <div className="border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-brand-950">{f.heading}</h2>
              <p className="text-xs text-stone-500">
                {t.hero.subtitle.split(".")[0]}.
              </p>
            </div>
            <PostJobForm f={f} compact />
          </section>

          {/* Recent Applications */}
          <section className="rounded-2xl border border-brand-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-brand-950">
                {e.recentApplications}
              </h2>
              <Link
                href="/employer/applicants"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-600"
              >
                {e.viewAll}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
                    <th className="px-5 py-3">#</th>
                    <th className="px-5 py-3">{f.jobTitle}</th>
                    <th className="px-5 py-3">{e.applicant}</th>
                    <th className="px-5 py-3">{e.experience}</th>
                    <th className="px-5 py-3">{e.appliedOn}</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {applicants.map((a) => (
                    <tr
                      key={a.id}
                      className="transition hover:bg-brand-50/40"
                    >
                      <td className="px-5 py-4 text-stone-400">{a.id}</td>
                      <td className="px-5 py-4 font-semibold text-brand-950">
                        {a.jobTitle}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-stone-700">{a.name}</p>
                        <p className="text-xs text-stone-400">{a.profession}</p>
                      </td>
                      <td className="px-5 py-4 text-stone-600">
                        {a.experience}
                      </td>
                      <td className="px-5 py-4 text-stone-500">
                        {a.appliedOn}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[a.status]}`}
                          >
                            {t.worker.statuses[a.status]}
                          </span>
                          <StatusForm
                            appId={a.appId}
                            current={a.status}
                            statuses={t.worker.statuses}
                            updateLabel={e.updateStatus}
                          />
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
          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-brand-950">{e.companyActions}</h2>
            <div className="mt-4 grid grid-cols-4 gap-1 rounded-xl bg-stone-100 p-1 text-center text-[10px] font-bold">
              {[
                { label: e.tabs.candidates, href: "/employer/applicants" },
                { label: e.tabs.jobs, href: "/employer/jobs" },
                { label: e.tabs.contracts, href: "/employer/contracts" },
                { label: e.tabs.payments, href: "/employer/payments" },
              ].map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className="rounded-lg py-1.5 text-stone-500 transition hover:bg-white hover:text-brand-800 hover:shadow-sm"
                >
                  {tab.label}
                </Link>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {[
                { label: e.postJob, href: "/employer/post-job", icon: PlusCircle },
                { label: e.viewApplicants, href: "/employer/applicants", icon: Users },
                { label: e.shortlist, href: "/employer/shortlist", icon: Star },
                { label: e.reports, href: "/employer/reports", icon: FileText },
              ].map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 py-2 text-[11px] font-bold text-stone-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                >
                  <a.icon className="h-3.5 w-3.5" />
                  {a.label}
                </Link>
              ))}
            </div>

            {/* Hiring progress funnel */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-brand-950">
                  {e.hiringProgress}
                </h3>
                <span className="text-[10px] font-semibold text-brand-600">
                  {hiringProgress}%
                </span>
              </div>
              <div className="mt-3 space-y-2.5">
                {hiringStages.map((s, i) => (
                  <div key={s.key}>
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-stone-600">
                        {e.stages[s.key]}
                      </span>
                      <span className="text-brand-700">{s.count}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className={`h-full rounded-full ${
                          i === hiringStages.length - 1
                            ? "bg-brand-600"
                            : "bg-gold-400"
                        }`}
                        style={{ width: `${s.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <h3 className="text-xs font-bold text-brand-950">
                {e.notifications}
              </h3>
              <Link
                href="/employer/notifications"
                className="text-[11px] font-bold text-brand-700"
              >
                {e.viewAll}
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {activity.map((item) => {
                const Icon = feedIcon[item.kind] ?? Bell;
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-2.5 rounded-lg bg-stone-50 p-2.5"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold leading-snug text-stone-700">
                        {item.text}
                      </p>
                      <p className="mt-0.5 text-[10px] text-stone-400">
                        {item.time}
                      </p>
                    </div>
                  </div>
                );
              })}
              {activity.length === 0 && (
                <p className="py-3 text-center text-xs text-stone-400">No activity yet</p>
              )}
            </div>
          </section>

          {user && (
            <ApplicationsChart data={monthlyApps} title={t.ui.applicationsChart} />
          )}

          {/* Quick actions */}
          <section className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white shadow-sm">
            <h3 className="font-bold">{e.hireWorkers}</h3>
            <p className="mt-1 text-xs text-brand-100/80">
              {t.cta.subheading}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { icon: Search, label: e.search },
                { icon: Star, label: e.shortlist },
                { icon: CalendarClock, label: e.interview },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="flex flex-col items-center gap-1.5 rounded-xl bg-white/10 py-3 text-[10px] font-bold"
                >
                  <Icon className="h-4 w-4 text-gold-300" />
                  {label}
                </span>
              ))}
            </div>
            <Link
              href="/employer/post-job"
              className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-gold-400 py-2.5 text-sm font-bold text-brand-950 transition hover:bg-gold-300"
            >
              {e.postJob}
              <ChevronRight className="h-4 w-4" />
            </Link>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
