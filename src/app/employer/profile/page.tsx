export const instant = false;

import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { type Lang } from "@/lib/i18n";
import { employerShell } from "@/lib/employer-shell";
import AppShell from "@/components/app/AppShell";
import EmptyState from "@/components/app/EmptyState";
import EmployerProfileForm from "@/components/employer/EmployerProfileForm";

export default async function Page() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, e, nav } = employerShell(lang);
  const user = await getSessionUser();
  const p = user?.employerProfile;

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
        <div className="max-w-2xl rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="font-bold text-emerald-950">{p.companyName}</h2>
            {p.verified ? (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                Verified
              </span>
            ) : (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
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
        </div>
      )}
    </AppShell>
  );
}
