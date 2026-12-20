export const instant = false;

import { cookies } from "next/headers";
import { dictionaries, type Lang } from "@/lib/i18n";
import TopBar from "@/components/landing/TopBar";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import JobBoard from "@/components/landing/JobBoard";
import HowItWorks from "@/components/landing/HowItWorks";
import Features from "@/components/landing/Features";
import CtaBanner from "@/components/landing/CtaBanner";
import Footer from "@/components/landing/Footer";

export default async function Home() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;

  return (
    <>
      <TopBar t={t} lang={lang} />
      <Navbar t={t} />
      <main className="fade-up flex-1">
        <Hero t={t} />
        <JobBoard t={t} limit={6} />
        <HowItWorks t={t} />
        <Features t={t} />
        <CtaBanner t={t} />
      </main>
      <Footer t={t} />
    </>
  );
}
