export const instant = false;

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BadgeCheck, Briefcase, MapPin } from "lucide-react";
import { cookies } from "next/headers";
import { dictionaries, type Lang } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getWorkerPublicProfile } from "@/lib/queries";

export default async function WorkerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const profile = await getWorkerPublicProfile(id);
  if (!profile) notFound();

  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-10">
      <div className="mx-auto max-w-lg">
        <Link
          href="/matching"
          className="text-sm font-bold text-emerald-700 hover:text-emerald-600"
        >
          ← {t.matching.matchedCandidates}
        </Link>
        <div className="mt-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-700 text-xl font-extrabold text-white">
              {profile.name.charAt(0)}
            </span>
            <div>
              <h1 className="text-lg font-extrabold text-emerald-950">
                {profile.name}
              </h1>
              <p className="text-sm text-stone-500">{profile.occupation}</p>
              {profile.verified && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  <BadgeCheck className="h-3 w-3" />
                  Verified
                </span>
              )}
            </div>
          </div>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <dt className="flex items-center gap-2 font-semibold text-stone-500">
                <Briefcase className="h-4 w-4" /> {t.matching.skills}
              </dt>
              <dd className="font-semibold text-emerald-950">{profile.skills}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <dt className="flex items-center gap-2 font-semibold text-stone-500">
                <MapPin className="h-4 w-4" /> {t.matching.location}
              </dt>
              <dd className="font-semibold text-emerald-950">{profile.location}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <dt className="font-semibold text-stone-500">Experience</dt>
              <dd className="font-semibold text-emerald-950">
                {profile.experience} {lang === "ti" ? "ዓመት" : "years"}
              </dd>
            </div>
            {profile.education && (
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <dt className="font-semibold text-stone-500">Education</dt>
                <dd className="font-semibold text-emerald-950">{profile.education}</dd>
              </div>
            )}
            {profile.expectedSalary != null && (
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <dt className="font-semibold text-stone-500">Expected Salary</dt>
                <dd className="font-semibold text-emerald-950">{profile.expectedSalary.toLocaleString()} ETB</dd>
              </div>
            )}
            {(profile.jobType || profile.availability) && (
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <dt className="font-semibold text-stone-500">Availability</dt>
                <dd className="font-semibold text-emerald-950">
                  {[profile.jobType, profile.availability].filter(Boolean).join(" / ")}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <dt className="font-semibold text-stone-500">Status</dt>
              <dd className="font-semibold text-emerald-950">{profile.status}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="font-semibold text-stone-500">Phone</dt>
              <dd className="font-semibold text-emerald-950">{profile.phone}</dd>
            </div>
          </dl>
        </div>
      </div>
    </main>
  );
}
