import {
  BarChart3,
  Briefcase,
  FileSignature,
  LayoutGrid,
  Phone,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import type { Dict } from "@/lib/i18n";
import {
  getOpenJobs,
  getPlatformStats,
  getRecruitmentOverview,
  getWeeklyApplications,
} from "@/lib/queries";
import { prisma } from "@/lib/db";

export default async function DashboardMock({ t }: { t: Dict }) {
  const m = t.mock;
  const [platform, overview, jobs, weekly, contracts, payments] =
    await Promise.all([
      getPlatformStats(),
      getRecruitmentOverview(),
      getOpenJobs(),
      getWeeklyApplications(),
      prisma.contract.count(),
      prisma.payment.count(),
    ]);
  const successPct =
    overview.totalApplicants > 0
      ? Math.round((overview.successfulHires / overview.totalApplicants) * 100)
      : 0;

  const cards = [
    { icon: Briefcase, label: "availableJobs", value: platform.jobs.toLocaleString("en-US"), tint: "bg-emerald-50 text-emerald-700" },
    { icon: FileSignature, label: "contracts", value: contracts.toLocaleString("en-US"), tint: "bg-amber-50 text-amber-600" },
    { icon: Wallet, label: "payments", value: payments.toLocaleString("en-US"), tint: "bg-sky-50 text-sky-700" },
    { icon: BarChart3, label: "reports", value: overview.totalApplicants.toLocaleString("en-US"), tint: "bg-violet-50 text-violet-700" },
  ] as const;

  const miniJobs = jobs.slice(0, 3).map((j) => ({
    title: j.title,
    meta: `${j.location ?? "Axum"} · ${j.category ?? j.profession ?? "General"}`,
    match: t.jobs.open,
  }));

  const maxBar = Math.max(...weekly, 1);
  const bars = weekly.map((n) => Math.max(Math.round((n / maxBar) * 100), 6));

  return (
    <div className="relative">
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-emerald-200/60 to-amber-200/60 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl">
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-stone-100 bg-stone-50 px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
          <span className="mx-auto rounded-md bg-white px-3 py-0.5 text-[11px] font-medium text-stone-400 shadow-sm">
            app.delala.et
          </span>
        </div>

        <div className="flex">
          {/* mini sidebar */}
          <div className="hidden flex-col items-center gap-4 border-r border-stone-100 bg-emerald-950/95 py-5 sm:flex">
            {[LayoutGrid, Users, Briefcase, BarChart3].map((Icon, i) => (
              <span
                key={i}
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  i === 0 ? "bg-amber-400 text-emerald-950" : "text-emerald-200/70"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
            ))}
          </div>

          <div className="flex-1 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-emerald-950">{m.title}</p>
                <p className="text-[11px] text-stone-400">{t.connect}</p>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-emerald-950">
                ደ
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {cards.map(({ icon: Icon, label, value, tint }) => (
                <div
                  key={label}
                  className="rounded-xl border border-stone-100 bg-stone-50/60 p-3"
                >
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${tint}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <p className="mt-2 text-base font-extrabold text-emerald-950">
                    {value}
                  </p>
                  <p className="text-[10px] font-medium text-stone-500">
                    {m[label]}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-xl border border-stone-100 p-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-emerald-950">
                  {m.recentJobs}
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                  <TrendingUp className="h-3 w-3" />
                  {m.matchRate} {successPct}%
                </span>
              </div>
              <div className="mt-2 space-y-1.5">
                {miniJobs.map((j) => (
                  <div
                    key={j.title}
                    className="flex items-center justify-between rounded-lg bg-stone-50 px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-emerald-950">
                        {j.title}
                      </p>
                      <p className="text-[10px] text-stone-400">{j.meta}</p>
                    </div>
                    <span className="ml-2 shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      {j.match}
                    </span>
                  </div>
                ))}
                {miniJobs.length === 0 && (
                  <p className="py-2 text-center text-[10px] text-stone-400">
                    No open jobs yet
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-end justify-between gap-3 rounded-xl border border-stone-100 p-3">
              <div className="flex h-16 items-end gap-1.5">
                {bars.map((h, i) => (
                  <span
                    key={i}
                    className="w-3 rounded-t bg-gradient-to-t from-emerald-600 to-amber-400"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <div className="text-right">
                <p className="text-[10px] font-medium text-stone-400">
                  {m.reports}
                </p>
                <p className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <Phone className="h-3 w-3" />
                  +251-911-123456
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
