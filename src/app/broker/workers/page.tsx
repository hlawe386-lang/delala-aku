export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import { BadgeCheck, MapPin } from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { searchWorkers } from "@/lib/queries";

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, b, nav } = brokerShell(lang);
  const workers = await searchWorkers({});

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/broker/workers"
      title={b.findWorkers}
      subtitle={b.subtitle}
      userRole="Delala (Broker)"
    >
      {workers.length === 0 ? (
        <EmptyState title={b.findWorkers} message={t.worker.comingSoon} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">{b.workerName}</th>
                <th className="px-5 py-3">{t.matching.skills}</th>
                <th className="px-5 py-3">{t.matching.location}</th>
                <th className="px-5 py-3">{t.recruitment.experience}</th>
                <th className="px-5 py-3 text-right">{t.matching.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {workers.map((w, i) => (
                <tr key={w.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-950">
                    <Link href={`/workers/${w.userId}`} className="hover:text-emerald-600 hover:underline">
                      {w.name}
                    </Link>
                    {w.verified && (
                      <BadgeCheck className="ml-1.5 inline h-4 w-4 text-emerald-600" />
                    )}
                  </td>
                  <td className="px-5 py-4 text-stone-600">{w.skills}</td>
                  <td className="px-5 py-4 text-stone-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {w.location}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-600">{w.experience} yrs</td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/workers/${w.userId}`}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-600"
                    >
                      {t.matching.viewProfile}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
