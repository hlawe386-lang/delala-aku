export const instant = false;

import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowLeft } from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import LoginForm from "@/components/LoginForm";

export default async function LoginPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const r = t.register;

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50 to-white">
      <header className="border-b border-emerald-100 bg-white/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-lg font-bold text-amber-300">
              ደ
            </span>
            <span className="text-lg font-extrabold text-emerald-950">
              DELALA
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.nav.home}
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <div className="rounded-2xl border border-emerald-100 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-extrabold text-emerald-950">
            {r.login}
          </h1>
          <p className="mt-1 text-sm text-stone-500">{t.tagline}</p>
          <LoginForm t={t} />
          <p className="mt-5 text-center text-sm text-stone-500">
            {r.newHere}{" "}
            <Link href="/register" className="font-bold text-emerald-700">
              {r.submit}
            </Link>
          </p>
          <p className="mt-2 text-center text-[11px] text-stone-400">
            Demo: +251911123456 / demo1234 (employer), +251944000333 / demo1234 (worker)
          </p>
        </div>
      </main>
    </div>
  );
}
