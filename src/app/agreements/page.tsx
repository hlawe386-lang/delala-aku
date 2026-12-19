export const instant = false;

import { cookies } from "next/headers";
import { CheckCircle2, Clock, FileSignature, FileText } from "lucide-react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import { verificationShell } from "@/lib/verification-shell";
import { supportStaffShell } from "@/lib/support-shell";
import AppShell from "@/components/app/AppShell";
import PrepareContractForm from "@/components/agreements/PrepareContractForm";
import ContractActions from "@/components/agreements/ContractActions";
import { AmendmentForm, SignedDocUpload } from "@/components/agreements/ContractExtraForms";
import { getSessionUser } from "@/lib/auth";
import { getBrokersForContract, getContractableApplications, getManagedContracts } from "@/lib/queries";

const statusStyle: Record<string, string> = {
  SIGNED: "bg-emerald-800 text-white",
  ISSUED: "bg-sky-100 text-sky-700",
  PENDING_SIGNATURE: "bg-amber-100 text-amber-700",
  AWAITING_SIGNATURE: "bg-amber-100 text-amber-700",
  DRAFT: "bg-stone-100 text-stone-600",
  EXPIRED: "bg-stone-200 text-stone-600",
  DISPUTED: "bg-orange-100 text-orange-700",
  TERMINATED: "bg-red-100 text-red-700",
};

const statusLabel: Record<string, string> = {
  SIGNED: "signed",
  ISSUED: "issued",
  PENDING_SIGNATURE: "pendingSignature",
  AWAITING_SIGNATURE: "awaitingSignature",
  DRAFT: "draft",
  EXPIRED: "expired",
  DISPUTED: "disputed",
  TERMINATED: "terminated",
};

export default async function AgreementsPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const a = t.agreements;
  const user = await getSessionUser();

  const shell =
    user?.role === "EMPLOYER"
      ? employerShell(lang)
      : user?.role === "BROKER"
        ? brokerShell(lang)
        : user?.role === "OFFICER"
          ? verificationShell(lang)
          : user?.role === "SUPPORT_STAFF"
            ? supportStaffShell(lang)
            : workerShell(lang);
  const { nav } = shell;

  const canManage =
    user?.role === "OFFICER" || user?.role === "BROKER" || user?.role === "EMPLOYER";
  const contracts = user ? await getManagedContracts(user) : [];
  const contractable =
    user && canManage ? await getContractableApplications(user) : [];

  const signed = contracts.filter((c) => c.status === "SIGNED").length;
  const awaiting = contracts.filter(
    (c) => c.status === "PENDING_SIGNATURE" || c.status === "AWAITING_SIGNATURE" || c.status === "ISSUED"
  ).length;
  const active = contracts.filter(
    (c) => !["TERMINATED", "DRAFT", "EXPIRED", "DISPUTED"].includes(c.status)
  ).length;
  const expiring = contracts.filter((c) => c.expiringSoon).length;
  const brokers = canManage ? await getBrokersForContract() : [];

  const statCards = [
    { icon: FileText, value: contracts.length, label: a.total },
    { icon: CheckCircle2, value: signed, label: a.signed },
    { icon: Clock, value: awaiting, label: a.pendingSig },
    { icon: FileSignature, value: active, label: a.active },
    { icon: Clock, value: expiring, label: a.expiringSoon },
  ];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/agreements"
      title={a.title}
      subtitle={a.subtitle}
      userRole={user?.role ?? ""}
    >
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(({ icon: Icon, value, label }) => (
          <div
            key={label}
            className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Icon className="h-4.5 w-4.5" />
            </span>
            <p className="mt-3 text-2xl font-extrabold text-emerald-950">
              {value}
            </p>
            <p className="text-xs font-medium text-stone-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Prepare new contract */}
      {canManage && (
        <section className="mt-6">
          <h2 className="mb-3 font-bold text-emerald-950">{a.prepare}</h2>
          <PrepareContractForm
            a={a}
            applications={contractable.map((app) => ({
              id: app.id,
              label: `${app.worker} — ${app.jobTitle} (${app.employer})`,
            }))}
            brokers={brokers}
          />
        </section>
      )}

      {/* Contracts table */}
      <section className="mt-6 rounded-2xl border border-emerald-100 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-4">
          <h2 className="font-bold text-emerald-950">{a.listTitle}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">{a.contractNo}</th>
                <th className="px-5 py-3">{a.worker}</th>
                <th className="px-5 py-3">{a.jobTitle}</th>
                <th className="px-5 py-3">{a.employer}</th>
                <th className="px-5 py-3">{a.broker}</th>
                <th className="px-5 py-3">{a.salary}</th>
                <th className="px-5 py-3">{a.duration}</th>
                <th className="px-5 py-3">{a.signatures}</th>
                <th className="px-5 py-3 text-right">{a.status}</th>
                <th className="px-5 py-3 text-right">{a.type}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {contracts.map((c, i) => (
                <tr key={c.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 text-stone-400">{i + 1}</td>
                  <td className="px-5 py-4 font-mono text-xs font-bold text-emerald-800">
                    {c.contractNumber}
                  </td>
                  <td className="px-5 py-4 font-semibold text-emerald-950">
                    {c.worker}
                    <span className="block text-[10px] font-normal text-stone-400">
                      {c.jobLocation}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-600">{c.jobTitle}</td>
                  <td className="px-5 py-4 text-stone-600">{c.employer}</td>
                  <td className="px-5 py-4 text-stone-600">{c.brokerName ?? "—"}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-800">
                    {c.salary}
                    <span className="block text-[10px] font-normal text-stone-400">
                      {c.salaryType}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-600">
                    {c.duration}
                    {c.endDate && (
                      <span className="block text-[10px] font-normal text-stone-400">
                        → {c.endDate}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1 text-[11px] font-semibold">
                      <span
                        className={
                          c.workerSigned ? "text-emerald-700" : "text-stone-400"
                        }
                      >
                        {c.workerSigned ? "✓" : "○"} {a.workerSigned}
                      </span>
                      <span
                        className={
                          c.employerSigned ? "text-emerald-700" : "text-stone-400"
                        }
                      >
                        {c.employerSigned ? "✓" : "○"} {a.employerSigned}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[c.status] ?? "bg-stone-100 text-stone-600"}`}
                    >
                      {a[statusLabel[c.status] as keyof typeof a] ?? c.status}
                    </span>
                    {c.expiringSoon && (
                      <span className="mt-1 block rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
                        {a.expiringSoon}
                      </span>
                    )}
                    {c.signedDocUrl && (
                      <a
                        href={c.signedDocUrl}
                        target="_blank"
                        className="mt-1 block text-[10px] font-bold text-sky-600 hover:underline"
                      >
                        {a.signedDoc} ↗
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <ContractActions
                      contractId={c.id}
                      status={c.status}
                      a={a}
                    />
                  </td>
                </tr>
              ))}
              {contracts.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-sm text-stone-400">
                    {a.noContracts}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Contract detail cards */}
      {contracts.length > 0 && (
        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          {contracts.slice(0, 6).map((c) => (
            <div
              key={`d-${c.id}`}
              className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-bold text-emerald-950">
                  <span className="mr-2 font-mono text-xs text-emerald-600">
                    {c.contractNumber}
                  </span>
                  {c.worker} — {c.jobTitle}
                </h3>
                {c.expiringSoon && (
                  <span className="rounded-full bg-orange-100 px-2.5 py-1 text-[11px] font-bold text-orange-700">
                    {a.expiringSoon}
                  </span>
                )}
              </div>
              <dl className="mt-3 space-y-2 text-xs">
                {([
                  [a.jobType, c.jobType],
                  [a.salary, c.salary ? `${c.salary} ${a.etb} / ${c.salaryType}` : "—"],
                  [a.workingHours, c.workingHours],
                  [a.startDate, c.startDate],
                  [a.endDate, c.endDate],
                  [a.probation, c.probation],
                  [a.benefits, c.benefits],
                  [a.leavePolicy, c.leavePolicy],
                  [a.broker, c.brokerName],
                  [a.responsibilities, c.responsibilities],
                  [a.employerDuties, c.employerDuties],
                  [a.employeeDuties, c.employeeDuties],
                  [a.terminationClause, c.terminationClause],
                  [a.disputeClause, c.disputeClause],
                  [a.brokerDuty, c.brokerDuty],
                  ["Signed", c.signedAt],
                ] as [string, string | null][]).map(([k, v]) =>
                  v ? (
                    <div key={k} className="flex justify-between gap-3">
                      <dt className="font-semibold text-stone-500">{k}</dt>
                      <dd className="max-w-[60%] text-right text-stone-600">{v}</dd>
                    </div>
                  ) : null
                )}
              </dl>
              {c.amendments.length > 0 && (
                <div className="mt-3 border-t border-stone-100 pt-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
                    {a.amendments}
                  </p>
                  <ul className="mt-1 space-y-1 text-xs text-stone-600">
                    {c.amendments.map((am) => (
                      <li key={am.id}>
                        <span className="font-semibold">{am.date}</span> — {am.note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-stone-100 pt-3">
                {!c.signedDocUrl && (
                  <SignedDocUpload contractId={c.id} label={a.uploadSigned} />
                )}
                {!["TERMINATED", "EXPIRED"].includes(c.status) && (
                  <AmendmentForm contractId={c.id} a={a} />
                )}
              </div>
            </div>
          ))}
        </section>
      )}
    </AppShell>
  );
}
