import Link from "next/link";
import type { Dict } from "@/lib/i18n";

export default function Navbar({ t }: { t: Dict }) {
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/#jobs", label: t.nav.jobs },
    { href: "/employers", label: t.nav.employers },
    { href: "/#about", label: t.nav.about },
    { href: "/#contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-xl font-bold text-amber-300">
            ደ
          </span>
          <span>
            <span className="block text-lg font-extrabold leading-tight text-emerald-950">
              DELALA
            </span>
            <span className="block text-[11px] font-medium leading-tight text-emerald-700">
              {t.tagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="text-sm font-medium text-stone-600 transition hover:text-emerald-700"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 sm:inline-block"
          >
            {t.auth.login}
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-amber-300"
          >
            {t.auth.register}
          </Link>
          <Link
            href="/post-job"
            className="hidden rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-600 md:inline-block"
          >
            {t.auth.postJob}
          </Link>
        </div>
      </div>
    </header>
  );
}
