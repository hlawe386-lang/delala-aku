export const instant = false;

import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import LoginForm from "@/components/LoginForm";

export default async function LoginPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const r = t.register;

  return (
    <div className="flex min-h-screen flex-col bg-brand-50">
      <header className="border-b border-brand-950/5 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-800 text-lg font-black text-gold-400 shadow-sm">
              ደ
            </span>
            <span className="text-lg font-black tracking-tight text-brand-950">
              DELALA
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-stone-500 transition hover:bg-brand-50 hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.nav.home}
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <div className="card-premium rounded-3xl p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-800 text-gold-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-black tracking-tight text-brand-950">
            {r.login}
          </h1>
          <p className="mt-1 text-sm text-stone-500">{t.tagline}</p>
          <LoginForm t={t} />
          <p className="mt-5 text-center text-sm text-stone-500">
            {r.newHere}{" "}
            <Link href="/register" className="font-bold text-brand-700 hover:underline">
              {r.submit}
            </Link>
          </p>
          <p className="mt-3 rounded-xl bg-brand-50 px-4 py-2.5 text-center text-[11px] font-medium text-stone-400">
            Demo: +251911123456 / demo1234 (employer), +251944000333 / demo1234 (worker)
          </p>
        </div>
      </main>
    </div>
  );
}
