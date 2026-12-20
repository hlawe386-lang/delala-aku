import Link from "next/link";
import type { Dict } from "@/lib/i18n";
import MobileMenu from "@/components/landing/MobileMenu";

export default function Navbar({ t }: { t: Dict }) {
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/#jobs", label: t.nav.jobs },
    { href: "/employers", label: t.nav.employers },
    { href: "/#about", label: t.nav.about },
    { href: "/#contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-brand-950/5 bg-white/85 backdrop-blur-lg">
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-800 text-xl font-black text-gold-400 shadow-sm ring-1 ring-brand-950/10">
            ደ
          </span>
          <span>
            <span className="block text-lg font-black leading-tight tracking-tight text-brand-950">
              DELALA
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-600">
              {t.tagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="nav-underline rounded-lg px-3.5 py-2 text-sm font-semibold text-stone-600 transition hover:text-brand-800"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden rounded-xl px-4 py-2.5 text-sm font-bold text-brand-800 transition hover:bg-brand-50 sm:inline-block"
          >
            {t.auth.login}
          </Link>
          <Link
            href="/register"
            className="pressable hidden rounded-xl bg-gold-400 px-4 py-2.5 text-sm font-bold text-brand-950 shadow-sm transition hover:bg-gold-300 sm:inline-block"
          >
            {t.auth.register}
          </Link>
          <Link
            href="/post-job"
            className="pressable hidden rounded-xl bg-brand-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 md:inline-block"
          >
            {t.auth.postJob}
          </Link>
          <MobileMenu
            links={links}
            login={t.auth.login}
            register={t.auth.register}
            postJob={t.auth.postJob}
          />
        </div>
      </div>
    </header>
  );
}
