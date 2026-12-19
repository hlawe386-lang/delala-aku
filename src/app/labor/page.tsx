export const instant = false;

import { cookies } from "next/headers";
import { Download, MapPin, TrendingUp, UserCheck } from "lucide-react";
import Link from "next/link";
import { type Lang, dictionaries } from "@/lib/i18n";
import { verificationShell } from "@/lib/verification-shell";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import { getSessionUser } from "@/lib/auth";
import { getLaborData } from "@/lib/queries";

function shellFor(user: { role: string } | null, lang: Lang) {
  if (user?.role === "EMPLOYER") return employerShell(lang);
  if (user?.role === "BROKER") return brokerShell(lang);
  if (user?.role === "OFFICER") return verificationShell(lang);
  return workerShell(lang);
}

function Bar({ label, value, max, suffix }: { label: string; value: number; max: number; suffix?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-40 truncate text-sm font-semibold text-emerald-950">{label}</span>
      <div className="h-3 flex-1 rounded-full bg-stone-100">
        <div className="h-3 rounded-full bg-emerald-600" style={{ width: `${(value / max) * 100}%` }} />
      </div>
      <span className="w-16 text-right text-xs font-bold text-emerald-800">
        {value}{suffix ?? ""}
      </span>
    </div>
  );
}

const inputCls =
  "rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500";

export default async function LaborPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const l = t.labor;
  const user = await getSessionUser();
  const { nav } = shellFor(user ?? null, lang);
  const sp = await searchParams;
  const from = sp.from ? new Date(sp.from) : undefined;
  const to = sp.to ? new Date(sp.to + "T23:59:59") : undefined;

  const d = await getLaborData({ from, to });
  const qs = new URLSearchParams();
  if (sp.from) qs.set("from", sp.from);
  if (sp.to) qs.set("to", sp.to);
  const query = qs.toString() ? `?${qs.toString()}` : "";
  const maxLoc = Math.max(1, ...d.jobsByLocation.map((j) => j.count));
  const maxOcc = Math.max(1, ...d.topProfessions.map((p) => p.count));
  const maxBroker = Math.max(1, ...d.brokerPerformance.map((b) => b.commission));

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/labor"
      title={l.title}
      subtitle={l.subtitle}
      userRole={user?.role ?? ""}
    >
      {/* Period filter + export */}
      <form method="get" className="mb-4 flex flex-wrap items-end gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{l.fromDate}</span>
          <input type="date" name="from" defaultValue={sp.from} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{l.toDate}</span>
          <input type="date" name="to" defaultValue={sp.to} className={inputCls} />
        </label>
        <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-600">
          {l.applyFilters}
        </button>
        <a
          href={`/labor/export${query}`}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
        >
          <Download className="h-3.5 w-3.5" /> {l.exportCsv}
        </a>
      </form>

      {/* Overview */}
      <h2 className="mb-3 font-bold text-emerald-950">{l.overview}</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        {[
          [l.workers, d.totals.workers],
          [l.employers, d.totals.employers],
          [l.brokers, d.totals.brokers],
          [l.jobs, d.totals.jobs],
          [l.applications, d.totals.applications],
          [l.signedContracts, d.totals.signedContracts],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
            <p className="text-xl font-extrabold text-emerald-950">{value}</p>
            <p className="text-xs font-medium text-stone-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Job market by location */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-emerald-950">
            <MapPin className="h-4 w-4 text-emerald-600" />
            {l.jobMarket}
          </h2>
          <div className="mt-4 space-y-2.5">
            {d.jobsByLocation.map((j) => (
              <Bar key={j.location} label={j.location} value={j.count} max={maxLoc} suffix={` ${l.jobs}`} />
            ))}
            {d.jobsByLocation.length === 0 && <p className="text-sm text-stone-400">—</p>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {d.jobsByStatus.map((s) => (
              <span key={s.status} className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-600">
                {s.status}: {s.count}
              </span>
            ))}
          </div>
        </section>

        {/* Top occupations */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-emerald-950">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            {l.employmentStats}
          </h2>
          <div className="mt-4 space-y-2.5">
            {d.topProfessions.map((p) => (
              <Bar key={p.occupation} label={p.occupation} value={p.count} max={maxOcc} suffix={` ${l.workers}`} />
            ))}
            {d.topProfessions.length === 0 && <p className="text-sm text-stone-400">—</p>}
          </div>
        </section>

        {/* Demand vs supply */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="flex items-center gap-2 font-bold text-emerald-950">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            {l.demandVsSupply}
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-emerald-100 text-xs font-bold uppercase tracking-wide text-emerald-800">
                  <th className="py-2 pr-4">{l.profession}</th>
                  <th className="py-2 pr-4">{l.demand}</th>
                  <th className="py-2 pr-4">{l.supply}</th>
                  <th className="py-2">{l.gap}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {d.demandVsSupply.map((x) => (
                  <tr key={x.profession}>
                    <td className="py-2.5 pr-4 font-semibold text-emerald-950">{x.profession}</td>
                    <td className="py-2.5 pr-4 text-stone-700">{x.demand}</td>
                    <td className="py-2.5 pr-4 text-stone-700">{x.supply}</td>
                    <td className={`py-2.5 font-bold ${x.gap > 0 ? "text-red-600" : x.gap < 0 ? "text-emerald-700" : "text-stone-500"}`}>
                      {x.gap > 0 ? `+${x.gap} ${l.shortage}` : x.gap}
                    </td>
                  </tr>
                ))}
                {d.demandVsSupply.length === 0 && (
                  <tr><td colSpan={4} className="py-6 text-center text-sm text-stone-400">—</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Sector demand detail */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-emerald-950">{l.sectorDemand}</h2>
          <div className="mt-4 space-y-2.5">
            {d.jobsByProfession.map((j) => (
              <Bar key={j.profession} label={j.profession} value={j.count} max={Math.max(1, ...d.jobsByProfession.map((x) => x.count))} suffix={` ${l.jobs}`} />
            ))}
            {d.jobsByProfession.length === 0 && <p className="text-sm text-stone-400">—</p>}
          </div>
        </section>

        {/* Monthly trend */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-emerald-950">{l.monthlyTrend}</h2>
          <div className="mt-4 flex items-end gap-2">
            {d.monthlyTrend.map((m) => {
              const max = Math.max(1, ...d.monthlyTrend.map((x) => x.count));
              return (
                <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-xs font-bold text-emerald-800">{m.count}</span>
                  <div className="w-full rounded-t-lg bg-emerald-600" style={{ height: `${Math.max(4, (m.count / max) * 100)}px` }} />
                  <span className="text-[10px] text-stone-400">{m.month.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Broker performance */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-emerald-950">
            <UserCheck className="h-4 w-4 text-emerald-600" />
            {l.brokerPerformance}
          </h2>
          <div className="mt-4 space-y-2.5">
            {d.brokerPerformance.map((b) => (
              <div key={b.name}>
                <Bar label={b.name} value={b.commission} max={maxBroker} suffix=" ETB" />
                <p className="ml-40 mt-0.5 text-[11px] text-stone-400">{b.referrals} {l.referrals}</p>
              </div>
            ))}
            {d.brokerPerformance.length === 0 && <p className="text-sm text-stone-400">—</p>}
          </div>
        </section>

        {/* Compliance */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-emerald-950">{l.compliance}</h2>
          <div className="mt-4 space-y-2.5">
            {d.compliance.map((c) => (
              <Bar key={c.status} label={c.status} value={c.count} max={Math.max(1, ...d.compliance.map((x) => x.count))} />
            ))}
            {d.compliance.length === 0 && <p className="text-sm text-stone-400">—</p>}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
