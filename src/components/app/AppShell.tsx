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

type GroupKey =
  | "groupOverview"
  | "groupJobs"
  | "groupMoney"
  | "groupRecords"
  | "groupComms"
  | "groupHelp"
  | "groupAccount"
  | "groupSystem";

const DASHBOARDS = new Set([
  "/worker",
  "/employer",
  "/broker",
  "/verification",
  "/recruitment",
  "/support",
]);

function groupOf(href: string): GroupKey {
  if (DASHBOARDS.has(href)) return "groupOverview";
  if (/^\/verification\//.test(href)) return "groupRecords";
  if (/post-job|\/jobs|applicants|shortlist|interviews|\/hire|matching|\/workers|\/employers/.test(href))
    return "groupJobs";
  if (/payments|commissions|earnings/.test(href)) return "groupMoney";
  if (/contracts|agreements|referrals|reports/.test(href)) return "groupRecords";
  if (/messages|notifications/.test(href)) return "groupComms";
  if (/support|complaints/.test(href)) return "groupHelp";
  if (/profile|settings/.test(href)) return "groupAccount";
  if (/admin|labor|system/.test(href)) return "groupSystem";
  return "groupOverview";
}

function groupNav(nav: NavItem[]) {
  const groups = new Map<GroupKey, NavItem[]>();
  for (const item of nav) {
    const g = groupOf(item.href);
    const list = groups.get(g) ?? [];
    list.push(item);
    groups.set(g, list);
  }
  return [...groups.entries()];
}

function NavLinks({
  nav,
  active,
  variant = "dark",
}: {
  nav: NavItem[];
  active: string;
  variant?: "dark" | "light";
}) {
  const light = variant === "light";
  return (
    <>
      {nav.map(({ href, label, icon: Icon }) => {
        const isActive = active === href;
        return (
          <Link
            key={href}
            href={href}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
              isActive
                ? light
                  ? "bg-gradient-to-r from-gold-400 to-gold-300 text-brand-950 shadow-md"
                  : "bg-gradient-to-r from-gold-400 to-gold-300 text-brand-950 shadow-lg shadow-gold-500/20"
                : light
                  ? "text-stone-600 hover:translate-x-0.5 hover:bg-brand-50 hover:text-brand-800"
                  : "text-brand-200/70 hover:translate-x-0.5 hover:bg-white/8 hover:text-white"
            }`}
          >
            {!isActive && (
              <span
                className={`absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-gold-400 opacity-0 transition group-hover:opacity-100 ${
                  light ? "" : ""
                }`}
              />
            )}
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                isActive
                  ? "bg-brand-950/15 text-brand-950"
                  : light
                    ? "bg-stone-100 text-stone-400 group-hover:bg-brand-100 group-hover:text-brand-700"
                    : "bg-white/5 text-brand-400 group-hover:bg-white/10 group-hover:text-gold-300"
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>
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
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-hidden bg-gradient-to-b from-brand-950 via-[#0a2e22] to-brand-950 lg:flex">
        {/* decorative glow */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-brand-500/20 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-3 px-5 pb-5 pt-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-xl font-black text-brand-950 shadow-lg shadow-gold-500/25 ring-1 ring-gold-200/50">
            ደ
          </span>
          <span>
            <span className="block text-base font-black leading-tight tracking-tight text-white">
              DELALA
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-300/80">
              {t.tagline}
            </span>
          </span>
        </Link>

        <div className="relative mx-5 mb-3 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent" />

        <nav className="relative flex-1 space-y-1 overflow-y-auto scroll-slim px-3 pb-4">
          {groupNav(nav).map(([group, items]) => (
            <div key={group} className="pt-2 first:pt-0">
              <p className="px-3 pb-1 text-[9px] font-black uppercase tracking-[0.16em] text-brand-500">
                {t.ui[group]}
              </p>
              <NavLinks nav={items} active={active} />
            </div>
          ))}
        </nav>

        <div className="relative border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 backdrop-blur">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-500 text-sm font-black text-brand-950">
              {displayName.charAt(0)}
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-brand-950 bg-brand-400" />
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
                className="rounded-lg p-1.5 text-brand-300 transition hover:bg-red-500/20 hover:text-red-300"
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
            {/* gold accent */}
            <span className="hidden h-8 w-1 shrink-0 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 sm:block" />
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
                  {groupNav(nav).map(([group, items]) => (
                    <div key={group}>
                      <p className="px-3 pb-1 pt-2 text-[9px] font-black uppercase tracking-[0.16em] text-stone-400">
                        {t.ui[group]}
                      </p>
                      <NavLinks nav={items} active={active} variant="light" />
                    </div>
                  ))}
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
              className="hidden items-center gap-2 rounded-full border border-brand-100 bg-brand-50/60 px-3.5 py-1.5 transition focus-within:border-gold-400 focus-within:ring-2 focus-within:ring-gold-300/50 md:flex"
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
              className="icon-pop relative rounded-full p-2 text-stone-500 transition hover:bg-brand-50 hover:text-brand-800"
            >
              <Bell className="h-5 w-5" />
            </Link>
            <Link
              href="/settings"
              aria-label="Settings"
              className="icon-pop hidden rounded-full p-2 text-stone-500 transition hover:bg-brand-50 hover:text-brand-800 sm:block"
            >
              <Settings className="h-5 w-5" />
            </Link>
            <Link
              href="/settings"
              className="icon-pop flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-700 to-brand-900 text-sm font-black text-gold-400 ring-2 ring-brand-100 transition hover:ring-gold-300"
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
