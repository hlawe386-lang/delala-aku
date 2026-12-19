export const instant = false;

import { cookies } from "next/headers";
import { Bell, CheckCheck } from "lucide-react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import { verificationShell } from "@/lib/verification-shell";
import { supportStaffShell } from "@/lib/support-shell";
import AppShell from "@/components/app/AppShell";
import { getSessionUser } from "@/lib/auth";
import { getNotifications } from "@/lib/queries";
import { markAllNotificationsRead } from "@/app/actions";

function shellFor(user: { role: string } | null, lang: Lang) {
  if (user?.role === "EMPLOYER") return employerShell(lang);
  if (user?.role === "BROKER") return brokerShell(lang);
  if (user?.role === "OFFICER") return verificationShell(lang);
  if (user?.role === "SUPPORT_STAFF") return supportStaffShell(lang);
  return workerShell(lang);
}

export default async function NotificationsPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const n = t.notifyPage;
  const user = await getSessionUser();
  const { nav } = shellFor(user ?? null, lang);

  const notifications = user ? await getNotifications(user.id) : [];
  const unread = notifications.filter((x) => !x.read).length;

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/notifications"
      title={n.title}
      subtitle={n.subtitle}
      userRole={user?.role ?? ""}
    >
      <section className="rounded-2xl border border-emerald-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
          <h2 className="font-bold text-emerald-950">
            {n.title} {unread > 0 && <span className="ml-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] text-white">{unread}</span>}
          </h2>
          {unread > 0 && (
            <form action={markAllNotificationsRead}>
              <button className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50">
                <CheckCheck className="h-3.5 w-3.5" />
                {n.markAllRead}
              </button>
            </form>
          )}
        </div>
        <div className="divide-y divide-stone-100">
          {notifications.map((x) => (
            <div key={x.id} className={`flex items-start gap-3 px-5 py-4 ${x.read ? "opacity-60" : ""}`}>
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${x.read ? "bg-stone-100 text-stone-400" : "bg-emerald-100 text-emerald-700"}`}>
                <Bell className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-stone-800">{x.text}</p>
                <p className="mt-0.5 text-[11px] text-stone-400">
                  {x.createdAt.toLocaleString()}
                </p>
              </div>
              {!x.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />}
            </div>
          ))}
          {notifications.length === 0 && (
            <p className="px-5 py-12 text-center text-sm text-stone-400">{n.noNotifications}</p>
          )}
        </div>
      </section>
    </AppShell>
  );
}
