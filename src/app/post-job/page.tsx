export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { dictionaries, type Lang } from "@/lib/i18n";
import Navbar from "@/components/landing/Navbar";
import TopBar from "@/components/landing/TopBar";
import Footer from "@/components/landing/Footer";
import { getSessionUser } from "@/lib/auth";

export default async function PostJobPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const user = await getSessionUser();

  if (user?.role === "EMPLOYER") redirect("/employer/post-job");
  if (user?.role === "OFFICER") redirect("/recruitment");

  return (
    <>
      <TopBar t={t} lang={lang} />
      <Navbar t={t} />
      <main className="flex-1 bg-stone-50 py-16">
        <div className="mx-auto max-w-xl px-4 text-center">
          <h1 className="text-3xl font-extrabold text-emerald-950">
            {t.auth.postJob}
          </h1>
          <p className="mt-3 text-stone-600">
            {user
              ? "Only employer accounts can post jobs. Register an employer account to continue."
              : "Register as an employer to post jobs and hire workers on Delala."}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register/employer"
              className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-600"
            >
              {t.register.employerTitle}
            </Link>
            <Link
              href="/login"
              className="rounded-xl border-2 border-emerald-700 px-6 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
            >
              {t.register.login}
            </Link>
          </div>
        </div>
      </main>
      <Footer t={t} />
    </>
  );
}
