export const instant = false;

import { cookies } from "next/headers";
import { type Lang } from "@/lib/i18n";
import { verificationShell } from "@/lib/verification-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { getVerificationList } from "@/lib/queries";

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, v, nav } = verificationShell(lang);
  const rejected = await getVerificationList("REJECTED");

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/verification/rejected"
      title={v.rejectedRecords}
      subtitle={v.subtitle}
      userRole={v.officer}
    >
      {rejected.length === 0 ? (
        <EmptyState title={v.rejectedRecords} message="No rejected records." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">{v.name}</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">{v.profession}</th>
                <th className="px-5 py-3.5">{v.submitted}</th>
                <th className="px-5 py-3.5 text-right">{t.commission.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rejected.map((item, i) => (
                <tr key={item.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4">
                    <p className="font-mono text-[10px] font-bold text-stone-400">{item.refNumber ?? "—"}</p>
                    <p className="font-semibold text-emerald-950">
                      {item.company ?? item.name}
                    </p>
                    {item.company && (
                      <p className="text-xs text-stone-400">{item.name}</p>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
                      {item.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-600">{item.detail}</td>
                  <td className="px-5 py-4 text-stone-500">{item.submitted}</td>
                  <td className="px-5 py-4 text-right">
                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">
                      {v.notifRejected}
                    </span>
                    {item.reviewNote && (
                      <p className="mt-1 max-w-[180px] text-right text-[10px] text-stone-400" title={item.reviewNote}>
                        {item.reviewNote}
                      </p>
                    )}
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
