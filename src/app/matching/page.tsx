export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import {
  Briefcase,
  ChevronRight,
  Search,
  Star,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { toolsShell } from "@/lib/tools-shell";
import AppShell from "@/components/app/AppShell";
import {
  getAllJobs,
  getApplicationOutcomeDistribution,
  getJobMatchCandidates,
  getJobsForWorker,
  getMatchFunnel,
  getMatchedCandidates,
  getMatchingActivity,
  getMatchingStats,
  getSkillsDemand,
  searchWorkers,
} from "@/lib/queries";
import { getSessionUser } from "@/lib/auth";
import { nominateCandidate } from "@/app/actions";

const statIcons = [Users, Briefcase, UserCheck, Zap] as const;
const statKeys = ["registered", "jobs", "matched", "success"] as const;

const activityIcon = {
  shortlisted: Star,
  job: Briefcase,
  hired: UserCheck,
} as const;

const activityStyle = {
  shortlisted: "bg-violet-100 text-violet-700",
  job: "bg-emerald-100 text-emerald-700",
  hired: "bg-sky-100 text-sky-700",
} as const;

export default async function MatchingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, m, nav } = toolsShell(lang);
  const sp = await searchParams;
  const str = (k: string) => {
    const v = sp[k];
    return typeof v === "string" && v.trim() ? v.trim() : "";
  };
  const filters = {
    name: str("name"),
    profession: str("profession"),
    skills: str("skills"),
    location: str("location"),
    minExperience: str("minExp") ? parseInt(str("minExp"), 10) : undefined,
    maxExperience: str("maxExp") ? parseInt(str("maxExp"), 10) : undefined,
    availability: str("availability") || undefined,
    employmentType: str("employmentType") || undefined,
    verifiedOnly: str("verified") === "1",
  };
  const jobId = str("jobId");
  const searched = Object.values(filters).some((v) => v !== "" && v !== false && v !== undefined);
  const user = await getSessionUser();

  const [stats, funnel, candidates, skills, outcomes, activity, results, matchData, workerJobs, openJobs] =
    await Promise.all([
      getMatchingStats(),
      getMatchFunnel(),
      getMatchedCandidates(),
      getSkillsDemand(),
      getApplicationOutcomeDistribution(),
      getMatchingActivity(),
      searched ? searchWorkers(filters) : Promise.resolve([]),
      jobId ? getJobMatchCandidates(jobId) : Promise.resolve({ job: null, candidates: [] }),
      user?.role === "WORKER" ? getJobsForWorker(user.id) : Promise.resolve([]),
      getAllJobs(),
    ]);
  const openJobOptions = openJobs.filter((j) => j.status === "OPEN");

  const statValues = [
    stats.registered.toLocaleString("en-US"),
    stats.jobs.toLocaleString("en-US"),
    stats.matched.toLocaleString("en-US"),
    stats.success,
  ];

  const others = Math.max(
    0,
    100 - (outcomes.matched + outcomes.hired + outcomes.pending + outcomes.rejected)
  );
  const outcomeBars = [
    { key: "matched", pct: outcomes.matched, cls: "bg-emerald-500" },
    { key: "hired", pct: outcomes.hired, cls: "bg-sky-400" },
    { key: "pending", pct: outcomes.pending, cls: "bg-amber-400" },
    { key: "rejected", pct: outcomes.rejected, cls: "bg-red-400" },
    { key: "others", pct: others, cls: "bg-stone-300" },
  ];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/matching"
      title={m.title}
      subtitle={m.subtitle}
      userRole={t.recruitment.role}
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
              <p className="text-xs font-medium text-stone-500">{m.stats[key]}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* Find the Perfect Match */}
          <section className="rounded-2xl border border-emerald-100 bg-white shadow-sm">
            <div className="border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-emerald-950">
                {m.findPerfectMatch}
              </h2>
            </div>
            <form method="get" action="/matching" className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-500">
                  {m.workerNameSearch}
                </span>
                <input name="name" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" defaultValue={filters.name} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-500">
                  {m.jobTitle}
                </span>
                <input name="profession" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" defaultValue={filters.profession} placeholder="Construction" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-500">
                  {m.skillsSearch}
                </span>
                <input name="skills" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" defaultValue={filters.skills} placeholder="Masonry, Welding" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-500">
                  {m.location}
                </span>
                <input name="location" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" defaultValue={filters.location} placeholder="Axum" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-500">
                  {m.minExperience}
                </span>
                <input name="minExp" type="number" min={0} className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" defaultValue={filters.minExperience ?? ""} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-500">
                  {m.maxExperience}
                </span>
                <input name="maxExp" type="number" min={0} className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" defaultValue={filters.maxExperience ?? ""} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-500">
                  {m.availability}
                </span>
                <select name="availability" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" defaultValue={filters.availability ?? ""}>
                  <option value="">{m.all}</option>
                  <option value="IMMEDIATE">{m.immediate}</option>
                  <option value="FULL_TIME">{m.fullTime}</option>
                  <option value="PART_TIME">{m.partTime}</option>
                  <option value="TEMPORARY">{m.temporary}</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-stone-500">
                  {m.employmentType}
                </span>
                <select name="employmentType" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" defaultValue={filters.employmentType ?? ""}>
                  <option value="">{m.all}</option>
                  <option value="FULL_TIME">{m.fullTime}</option>
                  <option value="PART_TIME">{m.partTime}</option>
                  <option value="TEMPORARY">{m.temporary}</option>
                </select>
              </label>
              <label className="flex items-end gap-2 pb-2 text-sm font-semibold text-stone-600">
                <input type="checkbox" name="verified" value="1" defaultChecked={filters.verifiedOnly} className="accent-emerald-700" />
                {m.verifiedOnly}
              </label>
              <div className="flex items-end">
                <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600">
                  <Search className="h-4 w-4" />
                  {m.findMatches}
                </button>
              </div>
            </form>
          </section>

          {/* Match results */}
          {searched && (
            <section className="rounded-2xl border border-emerald-100 bg-white shadow-sm">
              <div className="border-b border-stone-100 px-5 py-4">
                <h2 className="font-bold text-emerald-950">
                  {m.matchedCandidates} ({results.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                      <th className="px-5 py-3">#</th>
                      <th className="px-5 py-3">{m.workerName}</th>
                      <th className="px-5 py-3">{m.occupation}</th>
                      <th className="px-5 py-3">{m.skills}</th>
                      <th className="px-5 py-3">{m.location}</th>
                      <th className="px-5 py-3">{m.availability}</th>
                      <th className="px-5 py-3">{m.employmentType}</th>
                      <th className="px-5 py-3">{m.expectedSalary}</th>
                      <th className="px-5 py-3">{m.matchScore}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {results.map((w, i) => (
                      <tr key={w.id} className="transition hover:bg-emerald-50/40">
                        <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                        <td className="px-5 py-4 font-semibold text-emerald-950">
                          <Link href={`/workers/${w.userId}`} className="hover:text-emerald-600 hover:underline">
                            {w.name}
                          </Link>
                          {w.verified && (
                            <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              Verified
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-stone-600">{w.occupation}</td>
                        <td className="px-5 py-4 text-stone-600">{w.skills}</td>
                        <td className="px-5 py-4 text-stone-600">{w.location}</td>
                        <td className="px-5 py-4 text-stone-600">{w.availability}</td>
                        <td className="px-5 py-4 text-stone-600">{w.jobType}</td>
                        <td className="px-5 py-4 text-stone-600">
                          {w.expectedSalary ? `${w.expectedSalary.toLocaleString()} ETB` : "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            <Zap className="h-3 w-3" />
                            {w.score}%
                          </span>
                        </td>
                      </tr>
                    ))}
                    {results.length === 0 && (
                      <tr>
                        <td colSpan={9} className="px-5 py-8 text-center text-sm text-stone-400">
                          No matching workers found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Suitable workers for a selected job */}
          <section className="rounded-2xl border border-emerald-100 bg-white shadow-sm">
            <div className="border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-emerald-950">{m.workersForJob}</h2>
            </div>
            <form method="get" action="/matching" className="flex flex-wrap items-end gap-3 p-5">
              <label className="block min-w-[240px] flex-1">
                <span className="mb-1 block text-xs font-semibold text-stone-500">{m.selectJob}</span>
                <select name="jobId" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm" defaultValue={jobId}>
                  <option value="">—</option>
                  {openJobOptions.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.jobNumber ? `${j.jobNumber} — ` : ""}{j.title} ({j.employer})
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-600">
                {m.findMatches}
              </button>
            </form>
            {matchData.job && (
              <div className="overflow-x-auto border-t border-stone-100">
                <p className="px-5 pt-4 text-xs font-bold text-emerald-800">
                  {matchData.job.jobNumber ?? ""} {matchData.job.title} — {matchData.candidates.length} {m.matchedCandidates.toLowerCase()}
                </p>
                <table className="mt-2 w-full min-w-[860px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                      <th className="px-5 py-3">#</th>
                      <th className="px-5 py-3">{m.workerName}</th>
                      <th className="px-5 py-3">{m.occupation}</th>
                      <th className="px-5 py-3">{m.location}</th>
                      <th className="px-5 py-3">{m.availability}</th>
                      <th className="px-5 py-3">{m.expectedSalary}</th>
                      <th className="px-5 py-3">{m.reasons}</th>
                      <th className="px-5 py-3">{m.score}</th>
                      <th className="px-5 py-3 text-right">{m.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {matchData.candidates.map((c, i) => (
                      <tr key={c.userId} className="transition hover:bg-emerald-50/40">
                        <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                        <td className="px-5 py-4 font-semibold text-emerald-950">
                          <Link href={`/workers/${c.userId}`} className="hover:text-emerald-600 hover:underline">{c.name}</Link>
                        </td>
                        <td className="px-5 py-4 text-stone-600">{c.occupation}</td>
                        <td className="px-5 py-4 text-stone-600">{c.location}</td>
                        <td className="px-5 py-4 text-stone-600">{c.availability}</td>
                        <td className="px-5 py-4 text-stone-600">
                          {c.expectedSalary ? `${c.expectedSalary.toLocaleString()} ETB` : "—"}
                        </td>
                        <td className="px-5 py-4 text-[11px] text-stone-500">{c.reasons.join(", ")}</td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            <Zap className="h-3 w-3" />{c.score}%
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {user && ["BROKER", "OFFICER"].includes(user.role) ? (
                            c.alreadyReferred ? (
                              <span className="rounded-lg bg-stone-100 px-3 py-1.5 text-[11px] font-bold text-stone-500">{m.nominated}</span>
                            ) : (
                              <form action={nominateCandidate.bind(null, matchData.job!.id, c.userId)}>
                                <button type="submit" className="rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600">
                                  {m.nominate}
                                </button>
                              </form>
                            )
                          ) : (
                            <Link href={`/workers/${c.userId}`} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600">
                              {m.viewProfile}
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                    {matchData.candidates.length === 0 && (
                      <tr><td colSpan={9} className="px-5 py-8 text-center text-sm text-stone-400">—</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Jobs matched to the logged-in worker */}
          {user?.role === "WORKER" && workerJobs.length > 0 && (
            <section className="rounded-2xl border border-emerald-100 bg-white shadow-sm">
              <div className="border-b border-stone-100 px-5 py-4">
                <h2 className="font-bold text-emerald-950">{m.jobsForYou}</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                      <th className="px-5 py-3">#</th>
                      <th className="px-5 py-3">{m.jobTitle}</th>
                      <th className="px-5 py-3">{t.broker.employer}</th>
                      <th className="px-5 py-3">{m.location}</th>
                      <th className="px-5 py-3">{m.reasons}</th>
                      <th className="px-5 py-3">{m.score}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {workerJobs.map((j, i) => (
                      <tr key={j.id} className="transition hover:bg-emerald-50/40">
                        <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                        <td className="px-5 py-4 font-semibold text-emerald-950">
                          {j.jobNumber && <span className="mr-1.5 font-mono text-[10px] text-stone-400">{j.jobNumber}</span>}
                          {j.title}
                        </td>
                        <td className="px-5 py-4 text-stone-600">{j.employer}</td>
                        <td className="px-5 py-4 text-stone-600">{j.location}</td>
                        <td className="px-5 py-4 text-[11px] text-stone-500">{j.reasons.join(", ")}</td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            <Zap className="h-3 w-3" />{j.score}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Matching funnel */}
          <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-emerald-950">{m.matchingFunnel}</h2>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {funnel.map((s, i) => (
                <div
                  key={s.key}
                  className="rounded-xl border border-stone-100 bg-stone-50/60 p-3 text-center"
                >
                  <p className="text-xl font-extrabold text-emerald-800">
                    {s.count}
                  </p>
                  <p className="text-[10px] font-semibold text-stone-500">
                    {m.stats[s.key as keyof typeof m.stats] ??
                      t.employerDash.stages[s.key as keyof typeof t.employerDash.stages]}
                  </p>
                  <div className="mx-auto mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
                    <div
                      className={`h-full rounded-full ${
                        i === 0 ? "bg-amber-400" : i === 1 ? "bg-sky-400" : "bg-emerald-500"
                      }`}
                      style={{ width: `${Math.max(s.pct, 8)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Matched candidates */}
          <section className="rounded-2xl border border-emerald-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="font-bold text-emerald-950">
                {m.matchedCandidates}
              </h2>
              <Link
                href="/broker/workers"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"
              >
                {t.broker.viewAll}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                    <th className="px-5 py-3">#</th>
                    <th className="px-5 py-3">{m.workerName}</th>
                    <th className="px-5 py-3">{m.skills}</th>
                    <th className="px-5 py-3">{m.matchScore}</th>
                    <th className="px-5 py-3 text-right">{m.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {candidates.map((c) => (
                    <tr key={c.id} className="transition hover:bg-emerald-50/40">
                      <td className="px-5 py-4 text-stone-400">{c.id}</td>
                      <td className="px-5 py-4 font-semibold text-emerald-950">
                        {c.name}
                      </td>
                      <td className="px-5 py-4 text-stone-600">{c.skills}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                          <Zap className="h-3 w-3" />
                          {c.score}%
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/workers/${c.userId}`}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-600"
                        >
                          {m.viewProfile}
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {candidates.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-sm text-stone-400">
                        No workers registered yet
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
          <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-emerald-950">{m.matchingStats}</h2>
            <h3 className="mt-4 text-xs font-bold text-stone-500">
              {m.skillsInDemand}
            </h3>
            <div className="mt-3 space-y-2.5">
              {skills.map((s, i) => (
                <div key={s.skill}>
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-stone-600">{s.skill}</span>
                    <span className="text-emerald-700">{s.pct}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
                    <div
                      className={`h-full rounded-full ${
                        i === 0 ? "bg-emerald-600" : i === 1 ? "bg-amber-400" : "bg-sky-400"
                      }`}
                      style={{ width: `${Math.max(s.pct, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Outcome legend */}
            <div className="mt-5 grid grid-cols-5 gap-1 text-center text-[9px] font-bold text-stone-500">
              <span className="text-emerald-700">{m.matched}</span>
              <span className="text-sky-700">{m.hired}</span>
              <span className="text-amber-600">{m.pending}</span>
              <span className="text-red-500">{m.rejected}</span>
              <span>{m.others}</span>
            </div>
            <div className="mt-1 flex h-2 overflow-hidden rounded-full">
              {outcomeBars.map((b) =>
                b.pct > 0 ? (
                  <span key={b.key} className={b.cls} style={{ width: `${b.pct}%` }} />
                ) : null
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-emerald-950">
                {m.recentActivity}
              </h2>
              <Link
                href="/broker/reports"
                className="text-xs font-bold text-emerald-700"
              >
                {t.broker.viewAll}
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {activity.map((item) => {
                const Icon = activityIcon[item.kind];
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-lg bg-stone-50 p-3"
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${activityStyle[item.kind]}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold leading-snug text-stone-700">
                        {item.kind === "job"
                          ? `${m.jobPosted}: ${item.name}`
                          : `${t.employerDash.stages[item.kind as "shortlisted" | "hired"] ?? item.kind}: ${item.name}`}
                      </p>
                      <p className="mt-0.5 text-[10px] text-stone-400">
                        {item.time}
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
        </div>
      </div>
    </AppShell>
  );
}
