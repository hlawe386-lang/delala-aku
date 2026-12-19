import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { Dict } from "@/lib/i18n";
import { getOpenJobs } from "@/lib/queries";

export default async function JobBoard({ t }: { t: Dict }) {
  const j = t.jobs;
  const jobs = (await getOpenJobs()).slice(0, 5);

  return (
    <section id="jobs" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-emerald-950">
              {j.heading}
            </h2>
            <p className="mt-2 text-stone-500">{j.subheading}</p>
          </div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-600"
          >
            {j.viewAll}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-emerald-100 shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3.5">{j.id}</th>
                <th className="px-5 py-3.5">{j.title}</th>
                <th className="px-5 py-3.5">{j.type}</th>
                <th className="px-5 py-3.5">{j.location}</th>
                <th className="px-5 py-3.5">{j.budget}</th>
                <th className="px-5 py-3.5">{j.posted}</th>
                <th className="px-5 py-3.5">{j.status}</th>
                <th className="px-5 py-3.5 text-right">{j.workersNeeded}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {jobs.map((job, i) => (
                <tr
                  key={job.id}
                  className="transition hover:bg-emerald-50/40"
                >
                  <td className="px-5 py-4 font-mono text-xs text-stone-400">
                    JB-{String(i + 1).padStart(4, "0")}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-emerald-950">
                      {job.title}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-400">
                      {job.displayEmployer}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
                      {job.category ?? job.profession ?? "General"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 text-stone-600">
                      <MapPin className="h-3 w-3" />
                      {job.location ?? j.axum}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-semibold text-emerald-800">
                    {job.displaySalary}
                  </td>
                  <td className="px-5 py-4 text-stone-500">{job.displayDate}</td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      {j.open}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                      {job.requiredWorkers ?? "—"}
                    </span>
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sm text-stone-400">
                    No open jobs yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
