export const instant = false;

import Link from "next/link";
import { cookies } from "next/headers";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  ChevronRight,
  FileSignature,
  MapPin,
  Search,
  Send,
  Users,
  Zap,
} from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { applyToJob } from "@/app/actions";
import { getSessionUser } from "@/lib/auth";
import {
  getAppliedJobIds,
  getMyApplications,
  getOpenJobs,
  getPlatformStats,
} from "@/lib/queries";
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

export default async function WorkerDashboard({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; location?: string }>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const w = t.worker;
  const { nav } = workerShell(lang);
  const user = await getSessionUser();
  const sp = await searchParams;
  const category = sp.category?.trim() || "";
  const location = sp.location?.trim() || "";
  const [platform, allJobs] = await Promise.all([
    getPlatformStats(),
    user ? getOpenJobs() : Promise.resolve([]),
  ]);
  const jobs = allJobs
    .filter(
      (j) =>
        (!category ||
          (j.category ?? j.profession ?? "General")
            .toLowerCase()
            .includes(category.toLowerCase())) &&
        (!location ||
          (j.location ?? "").toLowerCase().includes(location.toLowerCase()))
    )
    .slice(0, 6);
  const appliedIds = user ? await getAppliedJobIds(user.id) : new Set<string>();
  const myApps = user ? await getMyApplications(user.id) : [];

  const successPct =
    platform.applications > 0 ? Math.round((platform.placements / platform.applications) * 100) : 0;

  const statCards = [
    { icon: Users, value: platform.workers.toLocaleString("en-US"), key: "registered" },
    { icon: Briefcase, value: platform.jobs.toLocaleString("en-US"), key: "openJobs" },
    { icon: Building2, value: platform.employers.toLocaleString("en-US"), key: "employers" },
    { icon: Zap, value: `${successPct}%`, key: "success" },
  ] as const;

  const categories = [
    t.register.occupation,
    "Construction",
    "Hospitality",
    "Cleaning",
    "Electrical",
    "Transport",
  ];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/worker"
      title={w.title}
      subtitle={w.subtitle}
      userName="Fitsum Tesfay"
      userRole={t.register.workerTitle}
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
            <p className="text-xs font-medium text-stone-500">{w.stats[key]}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Job Search */}
        <div className="rounded-2xl border border-brand-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
            <h2 className="font-bold text-brand-950">{w.searchJobs}</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              <BadgeCheck className="h-3.5 w-3.5" />
              {w.profileVerified}
            </span>
          </div>

          {/* Filters */}
          <form method="get" action="/worker" className="grid gap-3 border-b border-stone-100 p-5 sm:grid-cols-[1fr_1fr_auto]">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-500">
                {w.jobCategory}
              </span>
              <select name="category" className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" defaultValue={category}>
                <option value="">{w.allCategories}</option>
                {categories.slice(1).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-500">
                {w.location}
              </span>
              <select name="location" className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" defaultValue={location}>
                <option value="">All</option>
                <option>Axum</option>
                <option>Mekelle</option>
                <option>Adigrat</option>
              </select>
            </label>
            <div className="flex items-end">
              <button className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 py-2 text-sm font-bold text-white transition hover:bg-brand-600 sm:w-auto">
                <Search className="h-4 w-4" />
                {w.search}
              </button>
            </div>
          </form>

          {/* Job list */}
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-brand-950">
                {w.availableJobs}
              </h3>
              <Link
                href="/worker/jobs"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-600"
              >
                {w.viewAll}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-3 space-y-3">
              {jobs.length === 0 && (
                <EmptyState title={w.availableJobs} message="Check back soon for new openings." />
              )}
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col gap-3 rounded-xl border border-stone-100 bg-stone-50/60 p-4 transition hover:border-brand-200 hover:bg-brand-50/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-brand-950">
                        {job.title}
                      </p>
                      <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                        {job.category ?? job.profession ?? "General"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {job.displayEmployer}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {job.location ?? "Axum"}
                      </span>
                      <span className="font-semibold text-brand-700">
                        {job.displaySalary}
                      </span>
                      <span>{job.displayDate}</span>
                    </div>
                  </div>
                  {appliedIds.has(job.id) ? (
                    <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand-100 px-5 py-2 text-sm font-bold text-brand-700">
                      {w.statuses.applied}
                    </span>
                  ) : (
                    <form action={applyToJob.bind(null, job.id)}>
                      <button className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gold-400 px-5 py-2 text-sm font-bold text-brand-950 transition hover:bg-gold-300">
                        <Send className="h-3.5 w-3.5" />
                        {w.apply}
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* My Applications */}
        <div className="rounded-2xl border border-brand-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
            <h2 className="font-bold text-brand-950">
              {w.myApplicationsTitle}
            </h2>
            <Link
              href="/worker/applications"
              className="text-xs font-bold text-brand-700 hover:text-brand-600"
            >
              {w.viewAll}
            </Link>
          </div>
          <div className="divide-y divide-stone-100">
            {myApps.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-stone-400">
                No applications yet.
              </p>
            )}
            {myApps.map((app) => (
              <div key={app.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-950">
                      {app.title}
                    </p>
                    <p className="text-xs text-stone-500">{app.employer}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle[app.status]}`}
                  >
                    {w.statuses[app.status]}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-stone-400">
                  <span>
                    {w.appliedOn}: {app.appliedOn}
                    {app.startDate && ` · ${w.startDate}: ${app.startDate}`}
                  </span>
                  <Link
                    href="/worker/contracts"
                    className="inline-flex items-center gap-1 font-semibold text-brand-700"
                  >
                    <FileSignature className="h-3 w-3" />
                    {w.viewContract}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
