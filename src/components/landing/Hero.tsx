import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  FileSignature,
  MapPin,
  Search,
  ShieldCheck,
  UserCheck,
  Wallet,
  Zap,
} from "lucide-react";
import type { Dict } from "@/lib/i18n";
import DashboardMock from "@/components/landing/DashboardMock";
import { getPlatformStats, getRecruitmentOverview } from "@/lib/queries";

const trustIcons = [BadgeCheck, FileSignature, Wallet] as const;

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

  const trust = [t.hero.trustVerified, t.hero.trustContracts, t.hero.trustPayments];

  return (
    <section className="relative overflow-hidden bg-brand-950">
      {/* ambient glows */}
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-brand-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-gold-500/15 blur-3xl" />
      {/* subtle real-world photo texture */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.14]"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=2000&auto=format&fit=crop')",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-brand-950/70 via-brand-950/80 to-brand-950" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.5) 1px, transparent 0)",
          backgroundSize: "30px 30px",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-24 lg:pt-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs font-bold text-gold-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-gold-400" />
            {t.hero.badge}
          </span>

          <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
            {t.hero.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-100/80 sm:text-lg">
            {t.hero.subtitle}
          </p>

          {/* job search */}
          <form
            action="/jobs"
            method="get"
            className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/30 sm:flex-row sm:items-center"
          >
            <label className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2.5 transition focus-within:bg-brand-50">
              <Search className="h-5 w-5 shrink-0 text-brand-500" />
              <input
                name="q"
                type="search"
                placeholder={t.hero.searchJobs}
                className="w-full bg-transparent text-sm font-medium text-stone-800 outline-none placeholder:text-stone-400"
              />
            </label>
            <span className="hidden h-8 w-px bg-stone-200 sm:block" />
            <label className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2.5 transition focus-within:bg-brand-50 sm:max-w-[220px]">
              <MapPin className="h-5 w-5 shrink-0 text-brand-500" />
              <input
                name="location"
                type="text"
                placeholder={t.hero.location}
                className="w-full bg-transparent text-sm font-medium text-stone-800 outline-none placeholder:text-stone-400"
              />
            </label>
            <button
              type="submit"
              className="glow-hover group inline-flex items-center justify-center gap-2 rounded-xl bg-gold-400 px-6 py-3 text-sm font-black text-brand-950 shadow-md"
            >
              {t.hero.search}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-brand-200/80">
            <span className="font-bold text-brand-300">{t.hero.popular}</span>
            {["Mason", "Driver", "Cleaner", "Waiter", "Electrician"].map((c) => (
              <Link
                key={c}
                href={`/jobs?q=${encodeURIComponent(c)}`}
                className="transition hover:text-gold-300"
              >
                {c}
              </Link>
            ))}
          </div>

          {/* trust row */}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
            {trust.map((label, i) => {
              const Icon = trustIcons[i];
              return (
                <span key={label} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-100/90">
                  <Icon className="h-4 w-4 text-gold-400" />
                  {label}
                </span>
              );
            })}
          </div>

          {/* stats */}
          <div className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
            {stats.map(({ icon: Icon, value, key }) => (
              <div key={key} className="bg-brand-900/60 px-4 py-4 backdrop-blur">
                <Icon className="h-5 w-5 text-gold-400" />
                <p className="mt-2 text-2xl font-black text-white">{value}</p>
                <p className="text-[11px] font-semibold text-brand-200/70">
                  {t.stats[key]}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="glow-hover arrow-nudge inline-flex items-center gap-2 rounded-xl bg-gold-400 px-6 py-3 text-sm font-black text-brand-950 shadow-lg shadow-gold-500/25"
            >
              {t.auth.register}
              <ArrowRight className="arrow-icon h-4 w-4" />
            </Link>
            <Link
              href="/employer/post-job"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10"
            >
              {t.auth.postJob}
            </Link>
            <Link
              href="/employers"
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-bold text-brand-200 transition hover:text-white"
            >
              <ShieldCheck className="h-4 w-4" />
              {t.auth.workWithUs}
            </Link>
          </div>
        </div>

        <DashboardMock t={t} />
      </div>
    </section>
  );
}
