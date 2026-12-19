export const instant = false;

import { cookies } from "next/headers";
import { Database, Globe, Lock, Palette, ScrollText, ShieldAlert } from "lucide-react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { verificationShell } from "@/lib/verification-shell";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import AppShell from "@/components/app/AppShell";
import LanguageToggle from "@/components/LanguageToggle";
import { BackupPanel, BrandingForm } from "@/components/system/SystemPanels";
import { getSessionUser } from "@/lib/auth";
import { getBackups, getBranding, getSecurityStats, getSystemData } from "@/lib/queries";

function shellFor(user: { role: string } | null, lang: Lang) {
  if (user?.role === "EMPLOYER") return employerShell(lang);
  if (user?.role === "BROKER") return brokerShell(lang);
  if (user?.role === "OFFICER") return verificationShell(lang);
  return workerShell(lang);
}

export default async function SystemPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const s = t.system;
  const user = await getSessionUser();
  const { nav } = shellFor(user ?? null, lang);

  const isOfficer = user?.role === "OFFICER";
  const d = await getSystemData();
  const [backups, brand, sec] = isOfficer
    ? await Promise.all([getBackups(), getBranding(), getSecurityStats()])
    : [[], { platformName: "DELALA–Axum", tagline: "" }, null];
  const tableEntries = Object.entries(d.tables) as [string, number][];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/system"
      title={s.title}
      subtitle={s.subtitle}
      userRole={user?.role ?? ""}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Settings */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-emerald-950">
            <Lock className="h-4 w-4 text-emerald-600" />
            {s.settings} / {s.security}
          </h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <dt className="text-stone-500">{s.platform}</dt>
              <dd className="font-semibold text-emerald-950">DELALA–Axum v1.0</dd>
            </div>
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <dt className="text-stone-500">{s.openJobs}</dt>
              <dd className="font-semibold text-emerald-950">{d.openJobs}</dd>
            </div>
            <div className="pt-2 text-xs text-stone-500">{s.sessionNote}</div>
          </dl>
        </section>

        {/* Language */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-emerald-950">
            <Globe className="h-4 w-4 text-emerald-600" />
            {s.language}
          </h2>
          <p className="mt-3 text-sm text-stone-600">
            {s.currentLang}: <strong>{lang === "en" ? "English" : "ትግርኛ"}</strong>
          </p>
          <div className="mt-3">
            <LanguageToggle lang={lang} variant="light" />
          </div>
        </section>

        {/* Backup */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-emerald-950">
            <Database className="h-4 w-4 text-emerald-600" />
            {s.backup} / {s.database}
          </h2>
          <p className="mt-3 text-sm text-stone-600">{s.dbNote}</p>
          {isOfficer ? (
            <div className="mt-3">
              <BackupPanel s={s} backups={backups} />
            </div>
          ) : (
            <p className="mt-2 font-mono text-xs text-stone-500">{s.backupHint}: Postgres (Prisma Postgres)</p>
          )}
        </section>

        {/* Security detail */}
        {isOfficer && sec && (
          <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-bold text-emerald-950">
              <ShieldAlert className="h-4 w-4 text-emerald-600" />
              {s.security}
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between border-b border-stone-100 pb-2">
                <dt className="text-stone-500">{s.phoneVerifiedUsers}</dt>
                <dd className="font-semibold text-emerald-950">{sec.phoneVerified}</dd>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-2">
                <dt className="text-stone-500">{s.lockedAccounts}</dt>
                <dd className="font-semibold text-emerald-950">{sec.locked}</dd>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-2">
                <dt className="text-stone-500">{s.failedLoginUsers}</dt>
                <dd className="font-semibold text-emerald-950">{sec.failedLogins}</dd>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-2">
                <dt className="text-stone-500">{s.pendingOtps}</dt>
                <dd className="font-semibold text-emerald-950">{sec.pendingOtps}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-stone-500">{s.lockoutPolicy}</p>
            <p className="mt-1 text-xs text-stone-500">{s.otpStatus}</p>
          </section>
        )}

        {/* Branding */}
        {isOfficer && (
          <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-bold text-emerald-950">
              <Palette className="h-4 w-4 text-emerald-600" />
              {s.branding}
            </h2>
            <BrandingForm s={s} brand={brand} />
          </section>
        )}

        {/* Activity logs */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-emerald-950">
            <ScrollText className="h-4 w-4 text-emerald-600" />
            {s.activityLogs}
          </h2>
          <div className="mt-3 max-h-64 space-y-1.5 overflow-y-auto">
            {d.recentActivity.map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-xs">
                <span className="font-semibold text-stone-700">{l.action}</span>
                <span className="text-stone-500">{l.actor}</span>
                <span className="text-stone-400">{l.time}</span>
              </div>
            ))}
            {d.recentActivity.length === 0 && <p className="text-sm text-stone-400">—</p>}
          </div>
        </section>
      </div>

      {/* DB table counts */}
      <section className="mt-6 rounded-2xl border border-emerald-100 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-4">
          <h2 className="font-bold text-emerald-950">{s.database}</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 lg:grid-cols-4">
          {tableEntries.map(([name, count]) => (
            <div key={name} className="rounded-xl border border-stone-100 p-3">
              <p className="text-lg font-extrabold text-emerald-950">{count}</p>
              <p className="text-xs font-medium capitalize text-stone-500">{name}</p>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
