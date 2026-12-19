export const instant = false;

import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowLeft, ArrowRight, Briefcase, Handshake, HardHat } from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";

export default async function RegisterPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const r = t.register;

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand-50 to-white">
      <header className="border-b border-brand-100 bg-white/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-lg font-bold text-gold-300">
              ደ
            </span>
            <span className="text-lg font-extrabold text-brand-950">
              DELALA
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.nav.home}
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-12">
        <h1 className="text-2xl font-extrabold text-brand-950 sm:text-3xl">
          {r.chooseRole}
        </h1>
        <p className="mt-2 text-sm text-stone-500">{r.workerSubtitle}</p>

        <div className="mt-8 grid w-full gap-5 sm:grid-cols-3">
          <Link
            href="/register/worker"
            className="group rounded-2xl border-2 border-brand-100 bg-white p-8 text-center shadow-sm transition hover:border-brand-400 hover:shadow-md"
          >
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-700 text-gold-300 transition group-hover:bg-gold-400 group-hover:text-brand-950">
              <HardHat className="h-8 w-8" />
            </span>
            <h2 className="mt-5 text-lg font-bold text-brand-950">
              {r.imWorker}
            </h2>
            <p className="mt-1 text-sm text-stone-500">{r.imWorkerDesc}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-700">
              {r.submit}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>

          <Link
            href="/register/employer"
            className="group rounded-2xl border-2 border-gold-200 bg-white p-8 text-center shadow-sm transition hover:border-gold-400 hover:shadow-md"
          >
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-400 text-brand-950 transition group-hover:bg-brand-700 group-hover:text-gold-300">
              <Briefcase className="h-8 w-8" />
            </span>
            <h2 className="mt-5 text-lg font-bold text-brand-950">
              {r.imEmployer}
            </h2>
            <p className="mt-1 text-sm text-stone-500">{r.imEmployerDesc}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-gold-600">
              {r.submit}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>

          <Link
            href="/register/broker"
            className="group rounded-2xl border-2 border-sky-200 bg-white p-8 text-center shadow-sm transition hover:border-sky-400 hover:shadow-md"
          >
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-600 text-white transition group-hover:bg-brand-700">
              <Handshake className="h-8 w-8" />
            </span>
            <h2 className="mt-5 text-lg font-bold text-brand-950">
              {r.imBroker}
            </h2>
            <p className="mt-1 text-sm text-stone-500">{r.imBrokerDesc}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-sky-600">
              {r.submit}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        </div>

        <p className="mt-8 text-sm text-stone-500">
          {r.haveAccount}{" "}
          <Link href="/login" className="font-bold text-brand-700">
            {r.login}
          </Link>
        </p>
      </main>
    </div>
  );
}
