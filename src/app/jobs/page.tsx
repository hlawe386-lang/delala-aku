export const instant = false;

import { cookies } from "next/headers";
import { dictionaries, type Lang } from "@/lib/i18n";
import Navbar from "@/components/landing/Navbar";
import TopBar from "@/components/landing/TopBar";
import Footer from "@/components/landing/Footer";
import JobBoard from "@/components/landing/JobBoard";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; location?: string }>;
}) {
  const [store, sp] = await Promise.all([cookies(), searchParams]);
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;

  return (
    <>
      <TopBar t={t} lang={lang} />
      <Navbar t={t} />
      <main className="fade-up flex-1">
        <div className="bg-brand-50/60 pt-10">
          <JobBoard t={t} q={sp.q ?? ""} location={sp.location ?? ""} />
        </div>
      </main>
      <Footer t={t} />
    </>
  );
}
