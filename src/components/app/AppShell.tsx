import Link from "next/link";
import {
  Bell,
  LogOut,
  Search,
  User,
  type LucideIcon,
} from "lucide-react";
import LanguageToggle from "@/components/LanguageToggle";
import { logout } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import type { Dict, Lang } from "@/lib/i18n";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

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
    <div className="flex min-h-screen bg-stone-100">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-emerald-950 text-emerald-100 lg:flex">
        <Link href="/" className="flex items-center gap-3 px-5 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-lg font-bold text-emerald-950">
            ደ
          </span>
          <span>
            <span className="block text-base font-extrabold leading-tight text-white">
              DELALA
            </span>
            <span className="block text-[10px] font-medium text-emerald-300">
              {t.tagline}
            </span>
          </span>
        </Link>

        <nav className="mt-2 flex-1 space-y-1 px-3">
          {nav.map(({ href, label, icon: Icon }) => {
            const isActive = active === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? "bg-amber-400 text-emerald-950"
                    : "text-emerald-200/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-emerald-950">
              {displayName.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-emerald-300">{userRole}</p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                aria-label="Logout"
                className="rounded-lg p-1.5 text-emerald-300 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <div>
            <h1 className="text-lg font-extrabold text-emerald-950">{title}</h1>
            <p className="hidden text-xs text-stone-500 sm:block">{subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 md:flex">
              <Search className="h-4 w-4 text-stone-400" />
              <input
                placeholder={w.searchJobs}
                className="w-40 bg-transparent text-sm outline-none placeholder:text-stone-400"
              />
            </div>
            <LanguageToggle lang={lang} variant="light" />
            <button className="relative rounded-full p-2 text-stone-500 hover:bg-stone-100">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
            </button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
              <User className="h-4 w-4" />
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
