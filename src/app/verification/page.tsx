export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileText,
  LayoutGrid,
  LifeBuoy,
  MapPin,
  MessageSquare,
  ScrollText,
  Settings,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { verificationShell } from "@/lib/verification-shell";
import AppShell from "@/components/app/AppShell";
import { getSessionUser } from "@/lib/auth";
import { getAdminDashboard } from "@/lib/queries";

const professions = [
  "Construction", "Hospitality", "Cleaning", "Electrical",
  "Transport", "Security", "Driving", "Agriculture", "Other",
];

const shortcutDefs = [
  { key: "verification", href: "/verification/pending", icon: ShieldCheck },
  { key: "recruitment", href: "/recruitment", icon: Briefcase },
  { key: "matching", href: "/matching", icon: UserCheck },
  { key: "commissions", href: "/commissions", icon: Wallet },
  { key: "agreements", href: "/agreements", icon: ScrollText },
  { key: "complaints", href: "/complaints", icon: AlertTriangle },
  { key: "messages", href: "/messages", icon: MessageSquare },
  { key: "reports", href: "/reports", icon: BarChart3 },
  { key: "admin", href: "/admin", icon: LayoutGrid },
  { key: "system", href: "/system", icon: Settings },
  { key: "labor", href: "/labor", icon: MapPin },
  { key: "support", href: "/support", icon: LifeBuoy },
] as const;

function parseDate(v: string | undefined): Date | undefined {
  if (!v) return undefined;
  const d = new Date(v);
  return isNaN(d.getTime()) ? undefined : d;
}

export default async function VerificationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const d = t.dash;
  const { nav } = verificationShell(lang);
  const user = await getSessionUser();

  const sp = await searchParams;
  const str = (k: string) => {
    const v = sp[k];
    return typeof v === "string" ? v : undefined;
  };
  const filter = {
    from: parseDate(str("from")),
    to: parseDate(str("to")),
    category: str("category") || undefined,
  };
  const data = await getAdminDashboard(user?.id ?? "", filter);
  const { totals: s, commissions: c } = data;

  const mainCards = [
    { icon: Users, value: s.workers, label: d.cards.workers, href: "/admin" },
    { icon: Building2, value: s.employers, label: d.cards.employers, href: "/admin" },
    { icon: Star, value: s.brokers, label: d.cards.brokers, href: "/admin" },
    { icon: Briefcase, value: s.activeJobs, label: d.cards.activeJobs, href: "/worker/jobs" },
    { icon: ClipboardList, value: s.applications, label: d.cards.applications, href: "/recruitment" },
    { icon: CheckCircle2, value: s.placements, label: d.cards.placements, href: "/reports" },
    { icon: ShieldCheck, value: s.pendingVerifications, label: d.cards.pendingVerifications, href: "/verification/pending" },
    { icon: Wallet, value: `${c.total.toLocaleString()} ETB`, label: d.cards.revenue, href: "/commissions" },
  ];

  const miniStats = [
    { label: d.stats.todayPostings, value: s.todayPostings },
    { label: d.stats.monthJobs, value: s.monthJobs },
    { label: d.stats.monthApplications, value: s.monthApplications },
    { label: d.stats.monthPlacements, value: s.monthPlacements },
    { label: d.stats.activeAccounts, value: s.activeAccounts },
    { label: d.stats.inactiveAccounts, value: s.inactiveAccounts },
    { label: d.stats.openComplaints, value: s.openComplaints },
    { label: d.stats.openTickets, value: s.openTickets },
    { label: d.stats.totalCommission, value: `${c.total.toLocaleString()} ETB` },
    { label: d.stats.pendingCommission, value: `${c.pending.toLocaleString()} ETB` },
    { label: d.stats.pendingPayments, value: `${c.pendingPayments.toLocaleString()} ETB` },
    { label: d.stats.paidRevenue, value: `${c.paid.toLocaleString()} ETB` },
  ];

  const pendingCards = [
    { count: s.pendingWorkers, label: d.pending.workers, cls: "border-amber-200 bg-amber-50/60", bar: "bg-amber-500", text: "text-amber-600" },
    { count: s.pendingEmployers, label: d.pending.employers, cls: "border-sky-200 bg-sky-50/60", bar: "bg-sky-500", text: "text-sky-600" },
    { count: s.pendingBrokers, label: d.pending.brokers, cls: "border-emerald-200 bg-emerald-50/60", bar: "bg-emerald-500", text: "text-emerald-600" },
  ];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/verification"
      title={d.title}
      subtitle={d.subtitle}
      userName={user?.fullName ?? "Officer"}
      userRole="Officer"
    >
      {/* Filters */}
      <form
        method="get"
        className="mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm"
      >
        <p className="w-full text-xs font-bold uppercase tracking-wide text-emerald-800">
          {d.filters}
        </p>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-stone-500">{d.from}</span>
          <input type="date" name="from" defaultValue={str("from") ?? ""} className="rounded-lg border border-stone-200 px-3 py-2 text-sm" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-stone-500">{d.to}</span>
          <input type="date" name="to" defaultValue={str("to") ?? ""} className="rounded-lg border border-stone-200 px-3 py-2 text-sm" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-stone-500">{d.category}</span>
          <select name="category" defaultValue={str("category") ?? ""} className="rounded-lg border border-stone-200 px-3 py-2 text-sm">
            <option value="">{d.allCategories}</option>
            {professions.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-600">
          {d.apply}
        </button>
        <Link href="/verification" className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-bold text-stone-600 hover:bg-stone-50">
          {d.reset}
        </Link>
        <Link href="/reports" className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-500">
          <BarChart3 className="h-4 w-4" />
          {d.generateReport}
        </Link>
      </form>

      {/* Main KPI cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {mainCards.map(({ icon: Icon, value, label, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm transition hover:shadow-md"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Icon className="h-4.5 w-4.5" />
            </span>
            <p className="mt-3 truncate text-2xl font-extrabold text-emerald-950">{value}</p>
            <p className="flex items-center justify-between text-xs font-medium text-stone-500">
              {label}
              <ChevronRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
            </p>
          </Link>
        ))}
      </div>

      {/* Secondary stats */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {miniStats.map((st) => (
          <div key={st.label} className="rounded-xl border border-stone-100 bg-white px-3 py-3 shadow-sm">
            <p className="text-lg font-extrabold text-emerald-950">{st.value}</p>
            <p className="text-[10px] font-semibold leading-tight text-stone-500">{st.label}</p>
          </div>
        ))}
      </div>

      {/* Pending verifications */}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {pendingCards.map((p) => (
          <Link
            key={p.label}
            href="/verification/pending"
            className={`flex items-center justify-between rounded-2xl border p-4 transition hover:shadow-sm ${p.cls}`}
          >
            <div>
              <p className="text-sm font-bold text-emerald-950">{p.label}</p>
              <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-stone-200">
                <div className={`h-full rounded-full ${p.bar}`} style={{ width: `${Math.min(100, p.count * 20)}%` }} />
              </div>
            </div>
            <span className={`rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm ${p.text}`}>
              {p.count}
            </span>
          </Link>
        ))}
      </div>

      {/* Activity + Alerts + Jobs */}
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-emerald-950">{d.sections.recentActivity}</h2>
            <Link href="/admin" className="text-xs font-bold text-emerald-700">{d.sections.viewAll}</Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.recentActivity.map((a) => (
              <div key={a.id} className="flex items-start gap-3 rounded-lg bg-stone-50 p-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <FileText className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold leading-snug text-stone-700">
                    {a.actor} — {a.action}
                    {a.detail ? ` (${a.detail})` : ""}
                  </p>
                  <p className="mt-0.5 text-[10px] text-stone-400">
                    {a.entity ?? ""} · {a.time.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            {data.recentActivity.length === 0 && (
              <p className="py-4 text-center text-sm text-stone-400">{d.sections.noActivity}</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-emerald-950">{d.sections.alerts}</h2>
            <Link href="/notifications" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
              <Bell className="h-3.5 w-3.5" /> {d.sections.viewAll}
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.alerts.map((n) => (
              <Link
                key={n.id}
                href={n.link ?? "/notifications"}
                className="flex items-start gap-3 rounded-lg bg-amber-50/70 p-3 transition hover:bg-amber-50"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                  <Bell className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold leading-snug text-stone-700">{n.text}</p>
                  <p className="mt-0.5 text-[10px] text-stone-400">{n.time.toLocaleString()}</p>
                </div>
              </Link>
            ))}
            {data.alerts.length === 0 && (
              <p className="py-4 text-center text-sm text-stone-400">{d.sections.noAlerts}</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-emerald-950">{d.sections.recentJobs}</h2>
            <Link href="/recruitment" className="text-xs font-bold text-emerald-700">{d.sections.viewAll}</Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.recentJobs.map((j) => (
              <div key={j.id} className="rounded-lg bg-stone-50 p-3">
                <p className="text-xs font-bold text-emerald-950">{j.title}</p>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {j.employer} · {j.location} · {j.salary}
                </p>
                <p className="mt-0.5 text-[10px] text-stone-400">{j.posted}</p>
              </div>
            ))}
            {data.recentJobs.length === 0 && (
              <p className="py-4 text-center text-sm text-stone-400">{d.sections.noJobs}</p>
            )}
          </div>
        </section>
      </div>

      {/* Shortcuts */}
      <section className="mt-6">
        <h2 className="mb-3 font-bold text-emerald-950">{d.sections.shortcuts}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {shortcutDefs.map(({ key, href, icon: Icon }) => (
            <Link
              key={key}
              href={href}
              className="flex items-center gap-2.5 rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:border-emerald-300 hover:shadow"
            >
              <Icon className="h-4 w-4 shrink-0 text-emerald-600" />
              <span className="truncate">{d.shortcutsList[key]}</span>
              <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 text-stone-300" />
            </Link>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
