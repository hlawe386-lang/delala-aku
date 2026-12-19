export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { type Lang } from "@/lib/i18n";
import { employerShell } from "@/lib/employer-shell";
import AppShell from "@/components/app/AppShell";
import EditJobForm from "@/components/employer/EditJobForm";
import { getSessionUser } from "@/lib/auth";
import { getEmployerJobForEdit } from "@/lib/queries";

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, e, nav } = employerShell(lang);
  const user = await getSessionUser();
  if (!user || user.role !== "EMPLOYER") redirect("/login");

  const job = await getEmployerJobForEdit(id, user.id);
  if (!job) notFound();

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/employer/jobs"
      title={e.postJobForm.heading}
      subtitle={job.title}
      userRole={t.register.employerTitle}
    >
      <Link href="/employer/jobs" className="mb-4 inline-block text-sm font-bold text-emerald-700 hover:text-emerald-600">
        ← {e.manageJobs}
      </Link>
      <EditJobForm jobId={id} f={e.postJobForm} job={job} />
    </AppShell>
  );
}
