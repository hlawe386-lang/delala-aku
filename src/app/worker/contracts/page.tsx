export const instant = false;

import { cookies } from "next/headers";
import { FileSignature, MapPin } from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import { getSessionUser } from "@/lib/auth";
import { getWorkerContracts } from "@/lib/queries";
import { signContract } from "@/app/actions";
import ReviewForm from "@/components/reviews/ReviewForm";
import ReviewList from "@/components/reviews/ReviewList";

const statusStyle: Record<string, string> = {
  ISSUED: "bg-sky-100 text-sky-700",
  SIGNED: "bg-brand-600 text-white",
  ACTIVE: "bg-brand-100 text-brand-700",
  DRAFT: "bg-stone-100 text-stone-600",
  CANCELLED: "bg-red-100 text-red-700",
};

export default async function WorkerContractsPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, w, nav } = workerShell(lang);
  const user = await getSessionUser();
  const contracts = user ? await getWorkerContracts(user.id) : [];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/worker/contracts"
      title={w.myContracts}
      subtitle={w.subtitle}
      userName="Fitsum Tesfay"
      userRole={t.register.workerTitle}
    >
      {contracts.length === 0 ? (
        <EmptyState title={w.myContracts} message={w.comingSoon} />
      ) : (
        <div className="space-y-4">
          {contracts.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <FileSignature className="h-4 w-4 text-brand-600" />
                    <p className="font-bold text-brand-950">{c.jobTitle}</p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusStyle[c.status] ?? statusStyle.DRAFT}`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-stone-500">{c.party}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-stone-400">
                    <MapPin className="h-3 w-3" />
                    {c.location}
                    {c.signedAt && ` · Signed ${c.signedAt}`}
                  </p>
                </div>
              </div>
              {c.terms && (
                <p className="mt-3 rounded-lg bg-stone-50 p-3 text-xs leading-relaxed text-stone-600">
                  {c.terms}
                </p>
              )}
              {c.status !== "SIGNED" && (
                <form action={signContract.bind(null, c.id)} className="mt-3">
                  <button className="rounded-lg bg-brand-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-600">
                    {w.signContract}
                  </button>
                </form>
              )}
              {c.status === "SIGNED" && (
                <div className="mt-3">
                  {c.myReview ? (
                    <p className="text-xs font-semibold text-stone-500">
                      {t.reviews.alreadyReviewed} — ★ {c.myReview.rating}/5
                    </p>
                  ) : (
                    <ReviewForm contractId={c.id} labels={t.reviews} />
                  )}
                  <ReviewList
                    labels={t.reviews}
                    reviews={c.reviews.map((r) => ({
                      rating: r.rating,
                      comment: r.comment,
                      reviewer: r.reviewer.fullName,
                      date: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : null,
                    }))}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
