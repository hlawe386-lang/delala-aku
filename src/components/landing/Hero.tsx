import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  FileText,
  UserCheck,
  Zap,
} from "lucide-react";
import type { Dict } from "@/lib/i18n";
import DashboardMock from "@/components/landing/DashboardMock";
import { getPlatformStats, getRecruitmentOverview } from "@/lib/queries";

export default async function Hero({ t }: { t: Dict }) {
  const [platform, overview] = await Promise.all([
    getPlatformStats(),
    getRecruitmentOverview(),
  ]);
  const successPct =
    overview.totalApplicants > 0
      ? Math.round((overview.successfulHires / overview.totalApplicants) * 100)
      : 0;

  const stats = [
    { icon: Briefcase, value: platform.jobs.toLocaleString("en-US"), key: "available" },
    { icon: Building2, value: platform.employers.toLocaleString("en-US"), key: "hiring" },
    { icon: UserCheck, value: overview.successfulHires.toLocaleString("en-US"), key: "placed" },
    { icon: Zap, value: `${successPct}%`, key: "success" },
  ] as const;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50 via-white to-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgb(6 78 59 / 0.12) 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {t.hero.badge} — {t.connect}
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-emerald-950 sm:text-5xl">
            {t.hero.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
            {t.hero.subtitle}
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map(({ icon: Icon, value, key }) => (
              <div
                key={key}
                className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm"
              >
                <Icon className="h-5 w-5 text-amber-500" />
                <p className="mt-2 text-xl font-extrabold text-emerald-950">
                  {value}
                </p>
                <p className="text-[11px] font-medium leading-tight text-stone-500">
                  {t.stats[key]}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-600"
            >
              {t.auth.register}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/employer/post-job"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-emerald-700 px-6 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
            >
              {t.auth.postJob}
            </Link>
            <Link
              href="/employers"
              className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-stone-600 transition hover:text-emerald-700"
            >
              <FileText className="h-4 w-4" />
              {t.auth.workWithUs}
            </Link>
          </div>
        </div>

        <DashboardMock t={t} />
      </div>
    </section>
  );
}
