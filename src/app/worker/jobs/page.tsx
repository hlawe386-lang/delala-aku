export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import { MapPin, Send } from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { applyToJob } from "@/app/actions";
import { getSessionUser } from "@/lib/auth";
import { getAppliedJobIds, getOpenJobs, getFavoriteJobIds, getFavoriteJobs } from "@/lib/queries";
import FavoriteButton from "@/components/jobs/FavoriteButton";

export default async function WorkerJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; location?: string; saved?: string }>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, w, nav } = workerShell(lang);
  const user = await getSessionUser();
  const sp = await searchParams;
  const category = sp.category?.trim() || "";
  const location = sp.location?.trim() || "";
  const savedOnly = sp.saved === "1";
  const allJobs = user ? await getOpenJobs() : [];
  const jobs = savedOnly && user
    ? await getFavoriteJobs(user.id)
    : allJobs.filter(
    (j) =>
      (!category ||
        (j.category ?? j.profession ?? "General")
          .toLowerCase()
          .includes(category.toLowerCase())) &&
      (!location || (j.location ?? "").toLowerCase().includes(location.toLowerCase()))
  );
  const appliedIds = user ? await getAppliedJobIds(user.id) : new Set<string>();
  const favIds = user ? await getFavoriteJobIds(user.id) : new Set<string>();

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/worker/jobs"
      title={w.jobSearch}
      subtitle={w.availableJobs}
      userName="Fitsum Tesfay"
      userRole={t.register.workerTitle}
    >
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside className="h-fit rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-brand-950">{w.searchJobs}</h3>
          <form method="get" action="/worker/jobs" className="mt-4 space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-500">
                {w.jobCategory}
              </span>
              <select name="category" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-brand-500" defaultValue={category}>
                <option value="">{w.allCategories}</option>
                <option>Construction</option>
                <option>Hospitality</option>
                <option>Cleaning</option>
                <option>Electrical</option>
                <option>Transport</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-500">
                {w.location}
              </span>
              <select name="location" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-brand-500" defaultValue={location}>
                <option value="">All</option>
                <option>Axum</option>
                <option>Mekelle</option>
                <option>Adigrat</option>
              </select>
            </label>
            <button className="w-full rounded-lg bg-brand-700 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600">
              {w.search}
            </button>
          </form>
        </aside>

        {/* Results */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <a
              href="/worker/jobs"
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                !savedOnly ? "bg-brand-700 text-white" : "bg-white text-stone-500 ring-1 ring-brand-100 hover:bg-brand-50"
              }`}
            >
              {t.ui.allJobs}
            </a>
            <a
              href="/worker/jobs?saved=1"
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                savedOnly ? "bg-brand-700 text-white" : "bg-white text-stone-500 ring-1 ring-brand-100 hover:bg-brand-50"
              }`}
            >
              {t.ui.savedJobs}
            </a>
          </div>
          {jobs.length === 0 && (
            <EmptyState title={w.availableJobs} message="Check back soon for new openings." />
          )}
          {jobs.map((job) => (
            <div
              key={job.id}
              className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-brand-950">
                    <Link href={`/jobs/${job.id}`} className="transition hover:text-brand-600 hover:underline">
                      {job.title}
                    </Link>
                  </h3>
                  {user && (
                    <FavoriteButton
                      jobId={job.id}
                      initial={favIds.has(job.id)}
                      label={t.ui.favorite}
                    />
                  )}
                  {job.jobNumber && (
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[10px] font-bold text-stone-500">
                      {job.jobNumber}
                    </span>
                  )}
                  <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold text-brand-700">
                    {job.category ?? job.profession ?? "General"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-stone-500">{job.displayEmployer}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.location ?? "Axum"}
                  </span>
                  <span className="font-bold text-brand-700">{job.displaySalary}</span>
                  <span>{job.displayDate}</span>
                </div>
              </div>
              {appliedIds.has(job.id) ? (
                <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-brand-100 px-6 py-2.5 text-sm font-bold text-brand-700">
                  {w.statuses.applied}
                </span>
              ) : (
                <form action={applyToJob.bind(null, job.id)}>
                  <button className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gold-400 px-6 py-2.5 text-sm font-bold text-brand-950 transition hover:bg-gold-300">
                    <Send className="h-3.5 w-3.5" />
                    {w.apply}
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
