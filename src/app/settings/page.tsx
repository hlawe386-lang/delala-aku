export const instant = false;

import { cookies } from "next/headers";
import { type Lang, dictionaries } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import { verificationShell } from "@/lib/verification-shell";
import { supportStaffShell } from "@/lib/support-shell";
import AppShell from "@/components/app/AppShell";
import AccountSettings from "@/components/app/AccountSettings";
import VerificationUpload from "@/components/app/VerificationUpload";
import PhoneVerify from "@/components/app/PhoneVerify";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

function shellFor(user: { role: string } | null, lang: Lang) {
  if (user?.role === "EMPLOYER") return employerShell(lang);
  if (user?.role === "BROKER") return brokerShell(lang);
  if (user?.role === "OFFICER") return verificationShell(lang);
  if (user?.role === "SUPPORT_STAFF") return supportStaffShell(lang);
  return workerShell(lang);
}

export default async function SettingsPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const s = t.system;
  const user = await getSessionUser();
  const { nav } = shellFor(user ?? null, lang);

  let verified: boolean | null = null;
  let verificationDocs: string[] = [];
  if (user?.role === "WORKER") {
    const p = await prisma.workerProfile.findUnique({ where: { userId: user.id }, select: { verified: true } });
    verified = p?.verified ?? null;
  } else if (user?.role === "EMPLOYER") {
    const p = await prisma.employerProfile.findUnique({ where: { userId: user.id }, select: { verified: true } });
    verified = p?.verified ?? null;
  }
  if (user && user.role !== "OFFICER") {
    const v = await prisma.verification.findUnique({ where: { userId: user.id }, select: { documents: true, status: true } });
    if (v?.documents) {
      try {
        const parsed = JSON.parse(v.documents);
        if (Array.isArray(parsed)) verificationDocs = parsed;
      } catch {
        verificationDocs = v.documents.split(",").map((x) => x.trim()).filter(Boolean);
      }
    }
  }

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/settings"
      title={s.settings}
      subtitle={s.subtitle}
      userRole={user?.role ?? ""}
    >
      {user ? (
        <div className="space-y-6">
          <AccountSettings user={user} lang={lang} verified={verified} />
          <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <h2 className="font-bold text-emerald-950">{s.phoneVerify}</h2>
            <p className="mt-1 text-xs text-stone-500">{s.phoneVerifyDesc}</p>
            <div className="mt-4">
              <PhoneVerify
                phone={user.phone}
                verified={user.phoneVerified}
                labels={{
                  title: s.phoneVerify,
                  desc: s.phoneVerifyDesc,
                  verified: s.phoneVerified,
                  request: s.requestOtp,
                  enterCode: s.enterOtp,
                  verify: s.verifyOtp,
                  sent: s.otpSent,
                }}
              />
            </div>
          </section>
          {user.role !== "OFFICER" && (
            <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
              <h2 className="font-bold text-emerald-950">{s.verificationDocs}</h2>
              <p className="mt-1 text-xs text-stone-500">{s.verificationDocsDesc}</p>
              <div className="mt-4">
                <VerificationUpload
                  documents={verificationDocs}
                  labels={{
                    title: s.verificationDocs,
                    desc: s.verificationDocsDesc,
                    choose: s.chooseFile,
                    submit: s.uploadDoc,
                    view: s.viewDoc,
                  }}
                />
                {verificationDocs.length === 0 && (
                  <p className="mt-3 text-xs text-stone-400">{s.noDocs}</p>
                )}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-100 bg-white p-10 text-center text-sm text-stone-400">
          Please log in.
        </div>
      )}
    </AppShell>
  );
}
