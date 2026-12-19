export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import {
  Briefcase,
  ChevronRight,
  FileText,
  MapPin,
  Star,
  TrendingUp,
  UserCheck,
  Users,
  Wifi,
} from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { recruitmentShell } from "@/lib/recruitment-shell";
import AppShell from "@/components/app/AppShell";
import PostJobForm from "@/components/employer/PostJobForm";
import { getSessionUser } from "@/lib/auth";
import {
  getAllJobs,
  getEmployerOptions,
  getPlatformHiringStages,
  getRecentApplicants,
  getRecruitmentOverview,
  getRecruitmentStats,
  getWeeklyApplications,
} from "@/lib/queries";
import type { ApplicationStatus } from "@/lib/worker-data";

const statusStyle: Record<ApplicationStatus, string> = {
  applied: "bg-stone-100 text-stone-600",
  active: "bg-emerald-100 text-emerald-700",
  interview: "bg-sky-100 text-sky-700",
  pending: "bg-amber-100 text-amber-700",
  shortlisted: "bg-violet-100 text-violet-700",
  hired: "bg-emerald-600 text-white",
  rejected: "bg-red-100 text-red-700",
};

const statIcons = [Briefcase, Users, Star, UserCheck] as const;

export default async function RecruitmentPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, r, nav } = recruitmentShell(lang);

  const user = await getSessionUser();
  const [stats, jobs, stages, applicants, overview, weekly, employerOptions] = await Promise.all([
    getRecruitmentStats(),
    getAllJobs(),
    getPlatformHiringStages(),
    getRecentApplicants(),
    getRecruitmentOverview(),
    getWeeklyApplications(),
    user && user.role !== "WORKER" ? getEmployerOptions() : Promise.resolve([]),
  ]);

  const statValues = [
    stats.totalJobs.toString(),
    stats.openJobs.toString(),
    stats.shortlisted.toString(),
    stats.hired.toString(),
  ];
  const statKeys = ["totalJobs", "openJobs", "shortlisted", "hired"] as const;

  const overviewItems = [
    { label: "totalJobs", value: overview.totalJobs.toLocaleString("en-US") },
    { label: "totalApplicants", value: overview.totalApplicants.toLocaleString("en-US") },
    { label: "successfulHires", value: overview.successfulHires.toLocaleString("en-US") },
  ];

  const maxBar = Math.max(...weekly, 1);
  const chartBars = weekly.map((n) => Math.round((n / maxBar) * 100) || 4);

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/recruitment"
      title={r.title}
      subtitle={r.subtitle}
      userRole={r.role}
    >
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statKeys.map((key, i) => {
          const Icon = statIcons[i];
          return (
            <div
              key={key}
              className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Icon className="h-4.5 w-4.5" />
              </span>
              <p className="mt-3 text-2xl font-extrabold text-emerald-950">
                {statValues[i]}
              </p>
              <p className="text-xs font-medium text-stone-500">{r.stats[key]}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* Post a New Job */}
          <section className="rounded-2xl border border-emerald-100 bg-white shadow-sm">
            <div className="border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-emerald-950">{r.postNewJob}</h2>
            </div>
            <PostJobForm f={t.employerDash.postJobForm} compact employers={employerOptions} />
          </section>

          {/* My Jobs table */}
          <section className="rounded-2xl border border-emerald-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-emerald-950">{r.myJobs}</h2>
              <Link href="/recruitment/post-job" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-600">
                {r.postNewJob}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                    <th className="px-5 py-3">#</th>
                    <th className="px-5 py-3">{r.jobTitle}</th>
                    <th className="px-5 py-3">{t.broker.employer}</th>
                    <th className="px-5 py-3">{r.location}</th>
                    <th className="px-5 py-3">{r.deadline}</th>
                    <th className="px-5 py-3 text-right">{r.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {jobs.map((job, i) => (
                    <tr key={job.id} className="transition hover:bg-emerald-50/40">
                      <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                      <td className="px-5 py-4 font-semibold text-emerald-950">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-stone-400" />
                          {job.title}
                          {job.jobNumber && (
                            <span className="rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[10px] font-bold text-stone-500">
                              {job.jobNumber}
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-stone-600">{job.employer}</td>
                      <td className="px-5 py-4 text-stone-600">{job.location}</td>
                      <td className="px-5 py-4 text-stone-500">{job.deadline}</td>
                      <td className="px-5 py-4 text-right">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                            job.status === "OPEN"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {job.status === "OPEN" ? r.active : r.closed}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {jobs.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-sm text-stone-400">
                        No jobs yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right rail */}
        <div className="space-y-6">
          {/* Recruitment pipeline */}
          <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-emerald-950">
              {r.recruitmentPipeline}
            </h2>
            <div className="mt-4 space-y-3">
              {stages.map((s, i) => (
                <div key={s.key}>
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-stone-600">
                      {t.employerDash.stages[s.key]}
                    </span>
                    <span className="text-emerald-700">{s.count}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
                    <div
                      className={`h-full rounded-full ${
                        i === stages.length - 1 ? "bg-emerald-600" : "bg-amber-400"
                      }`}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent applicants */}
          <section className="rounded-2xl border border-emerald-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-emerald-950">{r.recentApplicants}</h2>
              <Link href="/recruitment/applicants" className="text-xs font-bold text-emerald-700">
                {r.viewAll}
              </Link>
            </div>
            <div className="divide-y divide-stone-100">
              {applicants.slice(0, 4).map((a) => (
                <div key={a.appId} className="flex items-center justify-between px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-emerald-950">
                      {a.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {a.profession} · {a.experience}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle[a.status]}`}>
                    {t.worker.statuses[a.status]}
                  </span>
                </div>
              ))}
              {applicants.length === 0 && (
                <p className="px-5 py-6 text-center text-sm text-stone-400">No applicants yet</p>
              )}
            </div>
          </section>

          {/* Hiring overview + chart */}
          <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-emerald-950">{r.hiringOverview}</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                <TrendingUp className="h-3 w-3" />
                +12%
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {overviewItems.map((o) => (
                <div key={o.label} className="rounded-xl bg-stone-50 p-2.5">
                  <p className="text-base font-extrabold text-emerald-800">
                    {o.value}
                  </p>
                  <p className="text-[9px] font-semibold leading-tight text-stone-500">
                    {r.stats[o.label as keyof typeof r.stats]}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex h-20 items-end gap-1.5 rounded-xl bg-stone-50 p-3">
              {chartBars.map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-emerald-600 to-amber-400"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] font-semibold text-stone-400">
              <span>7d ago</span>
              <span>Today</span>
              <span className="text-amber-600">{r.others} 10%</span>
            </div>
          </section>

          {/* Platform status */}
          <section className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-white px-5 py-4 shadow-sm">
            <div>
              <p className="text-xs font-semibold text-stone-500">
                {t.verification.platformStatus}
              </p>
              <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <Wifi className="h-4 w-4" />
                {t.verification.online}
              </p>
            </div>
            <FileText className="h-5 w-5 text-emerald-200" />
          </section>
        </div>
      </div>
    </AppShell>
  );
}
