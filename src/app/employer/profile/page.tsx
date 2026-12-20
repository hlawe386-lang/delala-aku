export const instant = false;

import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { type Lang } from "@/lib/i18n";
import { employerShell } from "@/lib/employer-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import EmployerProfileForm from "@/components/employer/EmployerProfileForm";
import ReviewList, { Stars } from "@/components/reviews/ReviewList";
import { getUserRating } from "@/lib/queries";

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, e, nav } = employerShell(lang);
  const user = await getSessionUser();
  const p = user?.employerProfile;
  const rating = user ? await getUserRating(user.id) : null;

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/employer/profile"
      title={e.companyProfile}
      subtitle={e.subtitle}
      userRole={t.register.employerTitle}
    >
      {!p || !user ? (
        <EmptyState title={e.companyProfile} message={t.worker.comingSoon} />
      ) : (
        <div className="max-w-2xl rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="font-bold text-brand-950">{p.companyName}</h2>
            {p.verified ? (
              <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                Verified
              </span>
            ) : (
              <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[11px] font-bold text-gold-700">
                Pending verification
              </span>
            )}
          </div>
          <EmployerProfileForm
            f={e.postJobForm}
            r={t.register}
            profile={{
              companyName: p.companyName,
              businessType: p.businessType ?? "",
              tin: p.tin ?? "",
              address: p.address ?? "",
              contactPerson: p.contactPerson ?? user.fullName,
              employeeCount: p.employeeCount ?? 0,
              email: user.email ?? "",
            }}
          />
          {rating && rating.count > 0 && (
            <div className="mt-6 border-t border-stone-100 pt-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-brand-950">{t.reviews.title}</h3>
                <Stars rating={rating.avg} />
                <span className="text-xs font-bold text-stone-600">
                  {rating.avg} ({rating.count} {t.reviews.reviews})
                </span>
              </div>
              <ReviewList labels={t.reviews} reviews={rating.reviews} />
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
