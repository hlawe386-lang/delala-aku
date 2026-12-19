export const instant = false;

import { cookies } from "next/headers";
import { dictionaries, type Lang } from "@/lib/i18n";
import Navbar from "@/components/landing/Navbar";
import TopBar from "@/components/landing/TopBar";
import Footer from "@/components/landing/Footer";
import JobBoard from "@/components/landing/JobBoard";

export default async function JobsPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;

  return (
    <>
      <TopBar t={t} lang={lang} />
      <Navbar t={t} />
      <main className="flex-1">
        <div className="bg-emerald-50/60 pt-10">
          <JobBoard t={t} />
        </div>
      </main>
      <Footer t={t} />
    </>
  );
}
