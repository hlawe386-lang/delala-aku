export const instant = false;

import { cookies } from "next/headers";
import { type Lang } from "@/lib/i18n";
import { employerShell } from "@/lib/employer-shell";
import AppShell from "@/components/app/AppShell";
import PostJobForm from "@/components/employer/PostJobForm";

export default async function PostJobPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const { t, e, nav } = employerShell(lang);
  const f = e.postJobForm;

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/employer/post-job"
      title={f.heading}
      subtitle={e.subtitle}
      userName="Axum Construction PLC"
      userRole={t.register.employerTitle}
    >
      <PostJobForm f={f} />
    </AppShell>
  );
}
