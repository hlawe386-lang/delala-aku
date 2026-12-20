export const instant = false;

import { cookies } from "next/headers";
import { type Lang } from "@/lib/i18n";
import { verificationShell } from "@/lib/verification-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import ReviewButtons from "@/components/verification/ReviewButtons";
import BulkVerifyForm from "@/components/verification/BulkVerifyForm";
import { getPendingVerifications } from "@/lib/queries";

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, v, nav } = verificationShell(lang);
  const pending = await getPendingVerifications();

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/verification/pending"
      title={v.pendingReviews}
      subtitle={v.subtitle}
      userName="Fitsum Tesfay"
      userRole={v.officer}
    >
      {pending.length === 0 ? (
        <EmptyState title={v.pendingReviews} message="All caught up — no pending reviews." />
      ) : (
        <BulkVerifyForm
          labels={{
            selectAll: t.ui.selectRecords,
            approve: t.ui.approveSelected,
            reject: t.ui.rejectSelected,
          }}
        >
        <div className="overflow-x-auto rounded-2xl border border-brand-100 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
                <th className="w-8 px-3 py-3.5" />
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Ref</th>
                <th className="px-5 py-3.5">{v.name}</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">{v.profession}</th>
                <th className="px-5 py-3.5">{v.submitted}</th>
                <th className="px-5 py-3.5">{v.documents}</th>
                <th className="px-5 py-3.5 text-right">{v.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {pending.map((item, i) => (
                <tr key={item.id} className="transition hover:bg-brand-50/40">
                  <td className="px-3 py-4">
                    <input type="checkbox" name="vids" value={item.id} className="h-3.5 w-3.5 accent-brand-700" />
                  </td>
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs font-bold text-brand-800">
                      {item.refNumber ?? "—"}
                    </span>
                    {item.status === "UNDER_REVIEW" && (
                      <span className="ml-1 rounded-full bg-gold-100 px-1.5 py-0.5 text-[9px] font-bold text-gold-700">
                        {v.underReview}
                      </span>
                    )}
                    {item.reviewNote && (
                      <p className="mt-0.5 max-w-[140px] truncate text-[10px] text-stone-400" title={item.reviewNote}>
                        {item.reviewNote}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      {item.photoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.photoUrl} alt="" className="h-8 w-8 rounded-full object-cover ring-1 ring-brand-100" />
                      )}
                      <div>
                        <p className="font-semibold text-brand-950">
                          {item.company ?? item.name}
                        </p>
                        {item.company && (
                          <p className="text-xs text-stone-400">{item.name}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
                      {item.role === "WORKER" ? v.pendingWorkers : v.pendingEmployers}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-600">{item.detail}</td>
                  <td className="px-5 py-4 text-stone-500">{item.submitted}</td>
                  <td className="px-5 py-4 text-xs">
                    {item.documents.length === 0 ? (
                      <span className="text-stone-400">—</span>
                    ) : (
                      <span className="flex flex-col gap-0.5">
                        {item.documents.map((d) => (
                          <a
                            key={d}
                            href={d}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-brand-700 underline"
                          >
                            {d.split("/").pop()}
                          </a>
                        ))}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <ReviewButtons
                      verificationId={item.id}
                      approveLabel={v.approve}
                      rejectLabel={v.reject}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </BulkVerifyForm>
      )}
    </AppShell>
  );
}
