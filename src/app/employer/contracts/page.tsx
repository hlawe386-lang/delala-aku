export const instant = false;

import { cookies } from "next/headers";
import { FileSignature } from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { employerShell } from "@/lib/employer-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { getSessionUser } from "@/lib/auth";
import { getEmployerContracts } from "@/lib/queries";
import { signContract } from "@/app/actions";
import ReviewForm from "@/components/reviews/ReviewForm";

const statusStyle: Record<string, string> = {
  ISSUED: "bg-sky-100 text-sky-700",
  SIGNED: "bg-brand-600 text-white",
  ACTIVE: "bg-brand-100 text-brand-700",
  DRAFT: "bg-stone-100 text-stone-600",
  CANCELLED: "bg-red-100 text-red-700",
};

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, e, nav } = employerShell(lang);
  const user = await getSessionUser();
  const contracts = user ? await getEmployerContracts(user.id) : [];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/employer/contracts"
      title={e.contracts}
      subtitle={e.subtitle}
      userName="Axum Construction PLC"
      userRole={t.register.employerTitle}
    >
      {contracts.length === 0 ? (
        <EmptyState title={e.contracts} message={t.worker.comingSoon} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-brand-100 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/60 text-xs font-bold uppercase tracking-wide text-brand-800">
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Worker</th>
                <th className="px-5 py-3.5">{e.postJobForm.jobTitle}</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Signed</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {contracts.map((c, i) => (
                <tr key={c.id} className="transition hover:bg-brand-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-brand-950">{c.worker}</p>
                    <p className="text-xs text-stone-400">{c.profession}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-stone-700">{c.jobTitle}</p>
                    {c.terms && (
                      <details className="mt-1">
                        <summary className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-brand-700">
                          <FileSignature className="h-3 w-3" />
                          Terms
                        </summary>
                        <p className="mt-1 max-w-md text-[11px] leading-relaxed text-stone-500">
                          {c.terms}
                        </p>
                      </details>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[c.status] ?? statusStyle.DRAFT}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-500">{c.signedAt ?? "—"}</td>
                  <td className="px-5 py-4 text-right">
                    {c.status !== "SIGNED" && (
                      <form action={signContract.bind(null, c.id)}>
                        <button className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-600">
                          {t.worker.signContract}
                        </button>
                      </form>
                    )}
                    {c.status === "SIGNED" && (
                      <div className="mt-1 inline-block text-left">
                        {c.myReview ? (
                          <p className="text-[11px] font-semibold text-stone-500">
                            {t.reviews.alreadyReviewed} — ★ {c.myReview.rating}/5
                          </p>
                        ) : (
                          <ReviewForm contractId={c.id} labels={t.reviews} compact />
                        )}
                      </div>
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
