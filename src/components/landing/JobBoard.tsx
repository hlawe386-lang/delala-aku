import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CalendarClock,
  MapPin,
  Search,
  Star,
  Users,
} from "lucide-react";
import type { Dict } from "@/lib/i18n";
import { getOpenJobs, getFavoriteJobIds, getEmployerRatingMap } from "@/lib/queries";
import { getSessionUser } from "@/lib/auth";
import FavoriteButton from "@/components/jobs/FavoriteButton";
import ShareButton from "@/components/jobs/ShareButton";

function matches(job: Awaited<ReturnType<typeof getOpenJobs>>[number], q: string, loc: string) {
  if (!q && !loc) return true;
  const hay = `${job.title} ${job.category ?? ""} ${job.profession ?? ""} ${job.description ?? ""} ${job.requiredSkills ?? ""}`.toLowerCase();
  const needle = q.toLowerCase();
  const locOk = !loc || (job.location ?? "").toLowerCase().includes(loc.toLowerCase()) || loc.toLowerCase() === "axum";
  return (!needle || hay.includes(needle)) && locOk;
}

export default async function JobBoard({
  t,
  q = "",
  location = "",
  limit,
}: {
  t: Dict;
  q?: string;
  location?: string;
  limit?: number;
}) {
  const j = t.jobs;
  const all = await getOpenJobs();
  const filtered = all.filter((job) => matches(job, q, location));
  const jobs = limit ? filtered.slice(0, limit) : filtered;
  const searching = Boolean(q || location);
  const user = await getSessionUser();
  const favIds = await getFavoriteJobIds(user?.id);
  const ratings = await getEmployerRatingMap(jobs.map((jb) => jb.employerId));

  return (
    <section id="jobs" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-black uppercase tracking-[0.18em] text-gold-600">
              {j.heading}
            </span>
            <h2 className="mt-1 text-3xl font-black tracking-tight text-brand-950">
              {searching ? `${filtered.length} ${j.results}` : j.subheading}
            </h2>
          </div>
          {!searching && (
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 px-4 py-2.5 text-sm font-bold text-brand-800 transition hover:bg-brand-50"
            >
              {j.viewAll}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* filter bar */}
        <form
          action="/jobs"
          method="get"
          className="mt-8 flex flex-col gap-2 rounded-2xl border border-brand-100 bg-brand-50/50 p-2 sm:flex-row sm:items-center"
        >
          <label className="flex flex-1 items-center gap-2.5 rounded-xl bg-white px-4 py-3 shadow-sm transition focus-within:ring-2 focus-within:ring-gold-300">
            <Search className="h-4.5 w-4.5 shrink-0 text-brand-500" />
            <input
              name="q"
              type="search"
              defaultValue={q}
              placeholder={j.keyword}
              className="w-full bg-transparent text-sm font-medium text-stone-800 outline-none placeholder:text-stone-400"
            />
          </label>
          <label className="flex flex-1 items-center gap-2.5 rounded-xl bg-white px-4 py-3 shadow-sm transition focus-within:ring-2 focus-within:ring-gold-300 sm:max-w-[240px]">
            <MapPin className="h-4.5 w-4.5 shrink-0 text-brand-500" />
            <input
              name="location"
              type="text"
              defaultValue={location}
              placeholder={j.locationPh}
              className="w-full bg-transparent text-sm font-medium text-stone-800 outline-none placeholder:text-stone-400"
            />
          </label>
          <button
            type="submit"
            className="pressable rounded-xl bg-brand-800 px-6 py-3 text-sm font-black text-white transition hover:bg-brand-700"
          >
            {j.search}
          </button>
        </form>

        {/* cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="group card-premium flex flex-col rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-950/10"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-base font-black text-gold-400">
                    {(job.displayEmployer || "D").charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 truncate text-sm font-bold text-stone-500">
                      <span className="truncate">{job.displayEmployer}</span>
                      {job.employer?.employerProfile?.verified && (
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                      )}
                      {job.employerId && ratings[job.employerId] && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-gold-600">
                          <Star className="h-3 w-3 fill-gold-400 text-gold-400" />
                          {ratings[job.employerId].avg}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                      {job.category ?? job.profession ?? "General"}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <ShareButton
                    label={t.ui.share}
                    copiedLabel={t.ui.linkCopied}
                    shareUrl={`/jobs/${job.id}`}
                  />
                  {user && (
                    <FavoriteButton
                      jobId={job.id}
                      initial={favIds.has(job.id)}
                      label={t.ui.favorite}
                    />
                  )}
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-brand-700 ring-1 ring-brand-100">
                    {j.open}
                  </span>
                </div>
              </div>

              <h3 className="mt-4 text-lg font-extrabold leading-snug text-brand-950 transition group-hover:text-brand-700">
                <Link href={`/jobs/${job.id}`}>{job.title}</Link>
              </h3>

              <div className="mt-3 space-y-1.5 text-sm text-stone-500">
                <p className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-brand-400" />
                  {job.location ?? j.axum}
                  {job.employmentType && (
                    <>
                      <span className="text-stone-300">·</span>
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-600">
                        {job.employmentType}
                      </span>
                    </>
                  )}
                </p>
                <p className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-brand-400" />
                  {j.postedBy} {job.displayEmployer}
                </p>
                {job.deadline && (
                  <p className="inline-flex items-center gap-1.5">
                    <CalendarClock className="h-4 w-4 text-gold-500" />
                    {j.deadline}: {new Date(job.deadline).toLocaleDateString()}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-end justify-between border-t border-stone-100 pt-4">
                <div>
                  <p className="text-[11px] font-semibold text-stone-400">{j.budget}</p>
                  <p className="text-base font-black text-brand-800">
                    {job.displaySalary}
                  </p>
                </div>
                {job.requiredWorkers != null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-1 text-[11px] font-bold text-gold-700">
                    <Users className="h-3.5 w-3.5" />
                    {job.requiredWorkers} {j.workers}
                  </span>
                )}
              </div>

              <Link
                href={`/jobs/${job.id}`}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-800 px-4 py-2.5 text-sm font-bold text-white transition group-hover:bg-brand-700"
              >
                {j.apply}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </article>
          ))}
        </div>

        {jobs.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-brand-200 bg-brand-50/50 px-6 py-16 text-center">
            <Briefcase className="mx-auto h-10 w-10 text-brand-300" />
            <p className="mt-3 text-sm font-semibold text-stone-500">
              {searching ? j.noResults : "No open jobs yet"}
            </p>
            {searching && (
              <Link
                href="/jobs"
                className="mt-4 inline-block text-sm font-bold text-brand-700 hover:underline"
              >
                {j.viewAll} →
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
