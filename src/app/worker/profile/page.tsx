export const instant = false;

import { cookies } from "next/headers";
import { BadgeCheck } from "lucide-react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import WorkerProfileForm from "@/components/worker/WorkerProfileForm";
import ReviewList, { Stars } from "@/components/reviews/ReviewList";
import { getSessionUser } from "@/lib/auth";
import { getUserRating } from "@/lib/queries";

export default async function WorkerProfilePage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const { w, nav } = workerShell(lang);
  const user = await getSessionUser();
  const p = user?.workerProfile;
  const rating = user ? await getUserRating(user.id) : null;

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/worker/profile"
      title={w.myProfile}
      subtitle={w.subtitle}
      userRole={t.register.workerTitle}
    >
      {!user || !p ? (
        <EmptyState title={w.myProfile} message={w.comingSoon} />
      ) : (
        <div className="max-w-2xl rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-700 text-xl font-extrabold text-white">
              {user.fullName.charAt(0)}
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-brand-950">
                {user.fullName}
              </h2>
              <p className="text-sm text-stone-500">{user.phone}</p>
              {p.verified && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                  <BadgeCheck className="h-3 w-3" />
                  Verified
                </span>
              )}
              <span className="ml-1 mt-1 inline-flex rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-stone-600">
                {p.status}
              </span>
              {p.cvUrl && (
                <a href={p.cvUrl} target="_blank" rel="noreferrer" className="ml-2 mt-1 inline-block text-[11px] font-bold text-brand-700 underline">
                  CV
                </a>
              )}
            </div>
          </div>
          <WorkerProfileForm
            f={t.register}
            profile={{
              occupation: p.occupation ?? "",
              skills: p.skills ?? "",
              location: p.location ?? "",
              experience: p.experience ?? 0,
              idNumber: p.idNumber ?? "",
              idType: p.idType ?? "",
              dob: p.dob?.toISOString() ?? "",
              gender: p.gender ?? "",
              altPhone: p.altPhone ?? "",
              address: p.address ?? "",
              kebele: p.kebele ?? "",
              education: p.education ?? "",
              expectedSalary: p.expectedSalary ?? 0,
              jobType: p.jobType ?? "",
              availability: p.availability ?? "",
              availabilityDate: p.availabilityDate?.toISOString() ?? "",
              workHistory: p.workHistory ?? "",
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
