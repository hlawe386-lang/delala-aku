export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CalendarClock,
  Clock,
  GraduationCap,
  MapPin,
  Send,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import Navbar from "@/components/landing/Navbar";
import TopBar from "@/components/landing/TopBar";
import Footer from "@/components/landing/Footer";
import FavoriteButton from "@/components/jobs/FavoriteButton";
import ShareButton from "@/components/jobs/ShareButton";
import { getSessionUser } from "@/lib/auth";
import {
  getJobById,
  getAppliedJobIds,
  getFavoriteJobIds,
  getEmployerRatingMap,
} from "@/lib/queries";
import { applyToJob } from "@/app/actions";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [store, job, user] = await Promise.all([
    cookies(),
    getJobById(id),
    getSessionUser(),
  ]);
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const j = t.jobs;

  if (!job || job.status !== "OPEN") notFound();

  const appliedIds = user?.role === "WORKER" ? await getAppliedJobIds(user.id) : new Set<string>();
  const favIds = user ? await getFavoriteJobIds(user.id) : new Set<string>();
  const ratings = job.employerId
    ? await getEmployerRatingMap([job.employerId])
    : {};
  const rating = job.employerId ? ratings[job.employerId] : undefined;
  const alreadyApplied = appliedIds.has(job.id);

  const facts = [
    job.location && { icon: MapPin, label: j.location, value: job.location },
    job.employmentType && { icon: Briefcase, label: j.employmentType, value: job.employmentType },
    job.workingHours && { icon: Clock, label: j.workingHours, value: job.workingHours },
    job.duration && { icon: CalendarClock, label: j.duration, value: job.duration },
    job.paymentFrequency && { icon: Wallet, label: j.paymentFreq, value: job.paymentFrequency },
    job.educationReq && { icon: GraduationCap, label: j.educationReq, value: job.educationReq },
    job.experienceReq != null && {
      icon: Briefcase,
      label: j.experienceReq,
      value: `${job.experienceReq} yrs`,
    },
    job.requiredWorkers != null && {
      icon: Users,
      label: j.workersNeeded,
      value: String(job.requiredWorkers),
    },
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: string }[];

  return (
    <>
      <TopBar t={t} lang={lang} />
      <Navbar t={t} />
      <main className="fade-up flex-1 bg-brand-50/50">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-600"
          >
            <ArrowLeft className="h-4 w-4" />
            {j.backToJobs}
          </Link>

          <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_300px]">
            {/* Main */}
            <article className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold text-brand-700">
                      {job.category ?? job.profession ?? "General"}
                    </span>
                    <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[10px] font-bold text-gold-700">
                      {j.open}
                    </span>
                    {job.jobNumber && (
                      <span className="font-mono text-[10px] font-bold text-stone-400">
                        {job.jobNumber}
                      </span>
                    )}
                  </div>
                  <h1 className="mt-2 text-2xl font-black tracking-tight text-brand-950">
                    {job.title}
                  </h1>
                </div>
                <div className="flex items-center gap-1">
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
                </div>
              </div>

              {/* facts grid */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl bg-brand-50/60 px-3 py-2.5 ring-1 ring-brand-100/60"
                  >
                    <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-stone-400">
                      <Icon className="h-3 w-3" />
                      {label}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold text-brand-900">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {job.description && (
                <div className="mt-6">
                  <h2 className="text-sm font-extrabold text-brand-950">
                    {j.description}
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-600">
                    {job.description}
                  </p>
                </div>
              )}

              {job.requiredSkills && (
                <div className="mt-5">
                  <h2 className="text-sm font-extrabold text-brand-950">
                    {j.skillsReq}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {job.requiredSkills.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean).map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {job.deadline && (
                <p className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-gold-50 px-3 py-2 text-xs font-bold text-gold-700 ring-1 ring-gold-200">
                  <CalendarClock className="h-3.5 w-3.5" />
                  {j.deadline}: {new Date(job.deadline).toLocaleDateString()}
                </p>
              )}
            </article>

            {/* Sidebar */}
            <aside className="space-y-4">
              <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
                <p className="text-[11px] font-semibold text-stone-400">{j.budget}</p>
                <p className="text-xl font-black text-brand-800">{job.displaySalary}</p>
                <p className="mt-1 text-xs text-stone-400">
                  {j.posted} {job.displayDate}
                </p>

                {user?.role === "WORKER" ? (
                  alreadyApplied ? (
                    <span className="mt-4 block rounded-xl bg-brand-100 px-4 py-3 text-center text-sm font-bold text-brand-700">
                      {j.appliedAlready}
                    </span>
                  ) : (
                    <form action={applyToJob.bind(null, job.id)} className="mt-4">
                      <button className="glow-hover flex w-full items-center justify-center gap-1.5 rounded-xl bg-gold-400 px-4 py-3 text-sm font-bold text-brand-950 transition hover:bg-gold-300">
                        <Send className="h-4 w-4" />
                        {j.applyNow}
                      </button>
                    </form>
                  )
                ) : (
                  <Link
                    href="/register/worker"
                    className="glow-hover mt-4 block rounded-xl bg-brand-700 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-brand-600"
                  >
                    {j.applyNow}
                  </Link>
                )}
              </div>

              {job.employer && (
                <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
                  <h2 className="text-sm font-extrabold text-brand-950">
                    {j.aboutEmployer}
                  </h2>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-800 text-base font-black text-gold-400">
                      {job.displayEmployer.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 truncate text-sm font-bold text-brand-950">
                        {job.displayEmployer}
                        {job.employer.employerProfile?.verified && (
                          <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" />
                        )}
                      </p>
                      <p className="text-xs text-stone-400">
                        {j.postedBy} {job.displayEmployer}
                      </p>
                      {rating && rating.count > 0 && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-gold-600">
                          <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                          {rating.avg} ({rating.count})
                        </p>
                      )}
                    </div>
                  </div>
                  <Link
                    href="/employers"
                    className="mt-3 inline-block text-xs font-bold text-brand-700 hover:underline"
                  >
                    {t.nav.employers ?? "Browse employers"} →
                  </Link>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
      <Footer t={t} />
    </>
  );
}
