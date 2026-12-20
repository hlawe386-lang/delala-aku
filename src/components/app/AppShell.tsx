import Link from "next/link";
import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import LanguageToggle from "@/components/LanguageToggle";
import ThemeToggle from "@/components/app/ThemeToggle";
import CallRinger from "@/components/app/CallRinger";
import { logout } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import type { Dict, Lang } from "@/lib/i18n";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

function NavLinks({
  nav,
  active,
}: {
  nav: NavItem[];
  active: string;
}) {
  return (
    <>
      {nav.map(({ href, label, icon: Icon }) => {
        const isActive = active === href;
        return (
          <Link
            key={href}
            href={href}
            className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
              isActive
                ? "bg-gold-400 text-brand-950 shadow-sm"
                : "text-brand-200/75 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon
              className={`h-4.5 w-4.5 shrink-0 transition ${
                isActive ? "text-brand-950" : "text-brand-400 group-hover:text-gold-300"
              }`}
            />
            <span className="flex-1 truncate">{label}</span>
            {isActive && <ChevronRight className="h-3.5 w-3.5" />}
          </Link>
        );
      })}
    </>
  );
}

export default async function AppShell({
  t,
  lang,
  nav,
  active,
  title,
  subtitle,
  userRole,
  children,
}: {
  t: Dict;
  lang: Lang;
  nav: NavItem[];
  active: string;
  title: string;
  subtitle: string;
  /** @deprecated session user name is used instead */
  userName?: string;
  userRole: string;
  children: React.ReactNode;
}) {
  const w = t.worker;
  const user = await requireUser(active);
  const displayName =
    user.employerProfile?.companyName ??
    (user.brokerProfile?.brokerCode
      ? `${user.fullName} · ${user.brokerProfile.brokerCode}`
      : user.fullName);

  return (
    <div className="flex min-h-screen bg-[#f4f6f5]">
      {/* Sidebar — desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-brand-950 lg:flex">
        <Link href="/" className="flex items-center gap-3 px-5 pb-5 pt-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-lg font-black text-brand-950 shadow-sm">
            ደ
          </span>
          <span>
            <span className="block text-base font-black leading-tight tracking-tight text-white">
              DELALA
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-400">
              {t.tagline}
            </span>
          </span>
        </Link>

        <p className="px-6 pb-2 text-[10px] font-black uppercase tracking-[0.18em] text-brand-500">
          Menu
        </p>
        <nav className="flex-1 space-y-1 overflow-y-auto scroll-slim px-3 pb-4">
          <NavLinks nav={nav} active={active} />
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-400 text-sm font-black text-brand-950">
              {displayName.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {displayName}
              </p>
              <p className="truncate text-[11px] font-medium text-brand-300">
                {userRole}
              </p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                aria-label="Logout"
                className="rounded-lg p-1.5 text-brand-300 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-brand-950/5 bg-white/85 px-4 py-3 backdrop-blur-lg sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {/* mobile menu */}
            <details className="group relative lg:hidden">
              <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-xl text-brand-900 transition hover:bg-brand-50 [&::-webkit-details-marker]:hidden">
                <Menu className="h-5 w-5 group-open:hidden" />
                <X className="hidden h-5 w-5 group-open:block" />
              </summary>
              <div className="absolute left-0 top-11 z-50 max-h-[70vh] w-64 overflow-y-auto scroll-slim rounded-2xl border border-brand-100 bg-white p-3 shadow-2xl">
                <div className="mb-2 flex items-center gap-2.5 border-b border-stone-100 px-2 pb-3 pt-1">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-400 text-sm font-black text-brand-950">
                    {displayName.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-brand-950">
                      {displayName}
                    </p>
                    <p className="text-[10px] font-medium text-stone-400">
                      {userRole}
                    </p>
                  </div>
                </div>
                <nav className="space-y-0.5">
                  <NavLinks nav={nav} active={active} />
                </nav>
                <form action={logout} className="mt-2 border-t border-stone-100 pt-2">
                  <button className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50">
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </form>
              </div>
            </details>

            <div className="min-w-0">
              <h1 className="truncate text-base font-black tracking-tight text-brand-950 sm:text-lg">
                {title}
              </h1>
              <p className="hidden truncate text-xs font-medium text-stone-400 sm:block">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <form
              action="/jobs"
              method="get"
              className="hidden items-center gap-2 rounded-full border border-brand-100 bg-brand-50/60 px-3.5 py-1.5 md:flex"
            >
              <Search className="h-4 w-4 text-brand-400" />
              <input
                name="q"
                placeholder={w.searchJobs}
                className="w-36 bg-transparent text-sm font-medium text-stone-600 outline-none placeholder:text-stone-400"
              />
            </form>
            <LanguageToggle lang={lang} variant="light" />
            <ThemeToggle />
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative rounded-full p-2 text-stone-500 transition hover:bg-brand-50 hover:text-brand-800"
            >
              <Bell className="h-5 w-5" />
            </Link>
            <Link
              href="/settings"
              aria-label="Settings"
              className="hidden rounded-full p-2 text-stone-500 transition hover:bg-brand-50 hover:text-brand-800 sm:block"
            >
              <Settings className="h-5 w-5" />
            </Link>
            <Link
              href="/settings"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-800 text-sm font-black text-gold-400 ring-2 ring-brand-100 transition hover:ring-gold-300"
            >
              <User className="hidden h-4 w-4" />
              {displayName.charAt(0)}
            </Link>
          </div>
        </header>

        <main className="fade-up flex-1 p-4 sm:p-6">{children}</main>
      </div>
      <CallRinger
        labels={{
          incoming: t.ui.incomingCall,
          join: t.ui.joinCallLabel,
          decline: t.ui.decline,
        }}
      />
    </div>
  );
}
