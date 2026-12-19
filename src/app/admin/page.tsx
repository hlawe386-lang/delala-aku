export const instant = false;

import Link from "next/link";
import { cookies } from "next/headers";
import { ShieldCheck, Users } from "lucide-react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { verificationShell } from "@/lib/verification-shell";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import { getSessionUser } from "@/lib/auth";
import { getAdminData } from "@/lib/queries";
import { suspendUser, reactivateUser } from "@/app/actions";
import StaffForm, { PasswordReset, RoleSelect, UnlockButton } from "@/components/admin/AdminUserActions";

function shellFor(user: { role: string } | null, lang: Lang) {
  if (user?.role === "EMPLOYER") return employerShell(lang);
  if (user?.role === "BROKER") return brokerShell(lang);
  if (user?.role === "OFFICER") return verificationShell(lang);
  return workerShell(lang);
}

const tabs = ["users", "auditLogs", "roles"] as const;
type Tab = (typeof tabs)[number];

const roleStyle: Record<string, string> = {
  WORKER: "bg-sky-100 text-sky-700",
  EMPLOYER: "bg-violet-100 text-violet-700",
  BROKER: "bg-amber-100 text-amber-700",
  OFFICER: "bg-emerald-100 text-emerald-700",
  SUPPORT_STAFF: "bg-cyan-100 text-cyan-700",
};

type AdminUser = {
  id: string; name: string; phone: string; role: string;
  verified: boolean | null; verificationStatus: string | null;
  isActive: boolean; suspendReason: string | null;
  failedLogins: number; lockedUntil: string | null;
  phoneVerified: boolean; lastLogin: string | null; joined: string;
};

function UsersTable({ users, a, filter, currentUserId }: { users: AdminUser[]; a: typeof dictionaries.en.admin; filter?: string; currentUserId: string }) {
  const rows = filter ? users.filter((u) => u.role === filter) : users;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead>
          <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
            <th className="px-5 py-3">{a.name}</th>
            <th className="px-5 py-3">{a.phone}</th>
            <th className="px-5 py-3">{a.role}</th>
            <th className="px-5 py-3">{a.verified}</th>
            <th className="px-5 py-3">{a.status}</th>
            <th className="px-5 py-3">{a.phoneOtp}</th>
            <th className="px-5 py-3">{a.lastLogin}</th>
            <th className="px-5 py-3">{a.joined}</th>
            <th className="px-5 py-3 text-right">{a.action}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {rows.map((u) => (
            <tr key={u.id} className="transition hover:bg-emerald-50/40">
              <td className="px-5 py-3.5 font-semibold text-emerald-950">{u.name}</td>
              <td className="px-5 py-3.5 text-stone-600">{u.phone}</td>
              <td className="px-5 py-3.5">
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${roleStyle[u.role] ?? "bg-stone-100 text-stone-600"}`}>
                  {u.role}
                </span>
                {u.id !== currentUserId && <RoleSelect userId={u.id} role={u.role} />}
              </td>
              <td className="px-5 py-3.5 text-stone-600">
                {u.verified === null ? "—" : u.verified ? a.approved : a.pending}
              </td>
              <td className="px-5 py-3.5">
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${u.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                  {u.isActive ? a.isActive : a.suspended}
                </span>
                {u.lockedUntil && new Date(u.lockedUntil) > new Date() && (
                  <span className="ml-1 rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
                    {a.locked}
                  </span>
                )}
                <p className="mt-0.5 text-[10px] text-stone-400">
                  {u.verificationStatus ?? "—"}
                  {u.suspendReason ? ` · ${a.suspendReason}: ${u.suspendReason}` : ""}
                  {u.failedLogins > 0 ? ` · ${a.failedLogins}: ${u.failedLogins}` : ""}
                </p>
              </td>
              <td className="px-5 py-3.5 text-stone-600">{u.phoneVerified ? "✓" : "—"}</td>
              <td className="px-5 py-3.5 text-xs text-stone-500">{u.lastLogin ?? a.never}</td>
              <td className="px-5 py-3.5 text-stone-500">{u.joined}</td>
              <td className="px-5 py-3.5">
                {u.id === currentUserId ? (
                  <span className="text-[11px] text-stone-400">—</span>
                ) : (
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="flex items-center gap-1.5">
                      {u.isActive ? (
                        <form action={suspendUser.bind(null, u.id)} className="flex items-center gap-1.5">
                          <input name="reason" placeholder={a.reasonPlaceholder} className="w-24 rounded-lg border border-stone-200 px-2 py-1 text-[11px]" />
                          <button type="submit" className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-500">
                            {a.suspend}
                          </button>
                        </form>
                      ) : (
                        <form action={reactivateUser.bind(null, u.id)} className="flex justify-end">
                          <button type="submit" className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500">
                            {a.reactivate}
                          </button>
                        </form>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <PasswordReset userId={u.id} a={a} />
                      {u.lockedUntil && new Date(u.lockedUntil) > new Date() && (
                        <UnlockButton userId={u.id} a={a} />
                      )}
                    </div>
                  </div>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={9} className="px-5 py-8 text-center text-sm text-stone-400">—</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; role?: string }>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const a = t.admin;
  const user = await getSessionUser();
  const { nav } = shellFor(user ?? null, lang);
  const { tab = "users", role } = await searchParams;
  const activeTab: Tab = tabs.includes(tab as Tab) ? (tab as Tab) : "users";

  const d = await getAdminData();

  const roleTabs = [
    { key: "", label: a.users },
    { key: "WORKER", label: a.workers },
    { key: "EMPLOYER", label: a.employers },
    { key: "BROKER", label: a.brokers },
    { key: "OFFICER", label: "Officers" },
    { key: "SUPPORT_STAFF", label: a.supportStaff },
  ];

  // roles & permissions matrix
  const matrix: { role: string; can: string[]; cannot: string[] }[] = [
    {
      role: "WORKER",
      can: ["Apply to jobs", "Sign contracts", "File complaints", "Message users"],
      cannot: ["Post jobs", "Review verifications", "Confirm payments", "Manage users"],
    },
    {
      role: "EMPLOYER",
      can: ["Post jobs", "Review applicants", "Hire workers", "Sign contracts"],
      cannot: ["Approve verifications", "Pay commissions", "Manage users"],
    },
    {
      role: "BROKER",
      can: ["Refer workers", "Track commissions", "Follow up complaints", "Update tickets"],
      cannot: ["Approve verifications", "Post platform jobs", "Manage users"],
    },
    {
      role: "OFFICER",
      can: ["Approve verifications", "Post jobs", "Resolve complaints", "Confirm payments", "Manage everything"],
      cannot: [],
    },
    {
      role: "SUPPORT_STAFF",
      can: ["Manage support tickets", "Reply to users", "Message users"],
      cannot: ["Approve verifications", "Manage users", "Confirm payments", "Access admin"],
    },
  ];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/admin"
      title={a.title}
      subtitle={a.subtitle}
      userRole={user?.role ?? ""}
    >
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tb) => (
          <Link
            key={tb}
            href={`/admin?tab=${tb}`}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === tb
                ? "bg-emerald-700 text-white"
                : "border border-emerald-100 bg-white text-emerald-800 hover:bg-emerald-50"
            }`}
          >
            {a[tb]}
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-emerald-950">{d.total}</p>
          <p className="text-xs font-medium text-stone-500">{a.totalUsers}</p>
        </div>
        {Object.entries(d.byRole).map(([role, count]) => (
          <div key={role} className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
            <p className="text-2xl font-extrabold text-emerald-950">{count}</p>
            <p className="text-xs font-medium text-stone-500">{role}</p>
          </div>
        ))}
      </div>

      {activeTab === "users" && (
        <section className="mt-6 rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <div className="p-5 pb-0">
            <h2 className="mb-3 font-bold text-emerald-950">{a.createStaff}</h2>
            <StaffForm a={a} />
          </div>
          <div className="flex flex-wrap items-center gap-2 border-b border-stone-100 px-5 py-4 mt-4">
            <Users className="h-4 w-4 text-emerald-600" />
            <h2 className="font-bold text-emerald-950">{a.users}</h2>
            <div className="ml-auto flex flex-wrap gap-1.5">
              {roleTabs.map((rt) => (
                <Link
                  key={rt.key}
                  href={`/admin?tab=users${rt.key ? `&role=${rt.key}` : ""}`}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    (role ?? "") === rt.key
                      ? "bg-emerald-700 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {rt.label}
                </Link>
              ))}
            </div>
          </div>
          <UsersTable users={d.users} a={a} filter={role} currentUserId={user?.id ?? ""} />
        </section>
      )}

      {activeTab === "auditLogs" && (
        <section className="mt-6 rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <div className="border-b border-stone-100 px-5 py-4">
            <h2 className="font-bold text-emerald-950">{a.auditLogs}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                  <th className="px-5 py-3">{a.time}</th>
                  <th className="px-5 py-3">{a.actor}</th>
                  <th className="px-5 py-3">{a.action}</th>
                  <th className="px-5 py-3">{a.entity}</th>
                  <th className="px-5 py-3">{a.detail}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {d.auditLogs.map((l) => (
                  <tr key={l.id} className="transition hover:bg-emerald-50/40">
                    <td className="px-5 py-3 text-stone-500">{l.time}</td>
                    <td className="px-5 py-3 font-semibold text-emerald-950">{l.actor}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[11px] text-stone-700">{l.action}</span>
                    </td>
                    <td className="px-5 py-3 text-stone-600">{l.entity}</td>
                    <td className="px-5 py-3 text-stone-500">{l.detail}</td>
                  </tr>
                ))}
                {d.auditLogs.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-stone-400">{a.noLogs}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "roles" && (
        <section className="mt-6 rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <div className="border-b border-stone-100 px-5 py-4">
            <h2 className="flex items-center gap-2 font-bold text-emerald-950">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              {a.roles}
            </h2>
          </div>
          <div className="grid gap-4 p-5 md:grid-cols-2">
            {matrix.map((m) => (
              <div key={m.role} className="rounded-xl border border-stone-100 p-4">
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${roleStyle[m.role] ?? "bg-stone-100 text-stone-600"}`}>
                  {m.role}
                </span>
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-emerald-700">{a.canDo}</p>
                <ul className="mt-1 space-y-1">
                  {m.can.map((c) => (
                    <li key={c} className="text-sm text-stone-600">✓ {c}</li>
                  ))}
                </ul>
                {m.cannot.length > 0 && (
                  <>
                    <p className="mt-3 text-xs font-bold uppercase tracking-wide text-red-500">{a.cannotDo}</p>
                    <ul className="mt-1 space-y-1">
                      {m.cannot.map((c) => (
                        <li key={c} className="text-sm text-stone-500">✗ {c}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </AppShell>
  );
}
