export const instant = false;

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { type Lang, dictionaries } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getManagedContracts } from "@/lib/queries";
import PrintButton from "@/components/agreements/PrintButton";

export default async function ContractPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const a = t.agreements;
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const contracts = await getManagedContracts(user);
  const c = contracts.find((x) => x.id === id);
  if (!c) notFound();

  const rows: [string, string][] = [
    [a.contractNo, c.contractNumber],
    [a.worker, c.worker],
    [a.jobTitle, c.jobTitle],
    [a.employer, c.employer],
    ...(c.brokerName ? ([[a.broker, c.brokerName]] as [string, string][]) : []),
    [a.jobType, c.jobType],
    [a.salary, c.salary ? `${c.salary} ${a.etb} (${c.salaryType})` : "—"],
    [a.workingHours, c.workingHours ?? "—"],
    [a.duration, c.duration],
    [a.startDate, c.startDate ?? "—"],
    [a.endDate, c.endDate ?? "—"],
    [a.probation, c.probation ?? "—"],
    [a.benefits, c.benefits ?? "—"],
    [a.leavePolicy, c.leavePolicy ?? "—"],
    [a.status, c.status],
  ];

  const clause = (title: string, body?: string | null) =>
    body ? (
      <section key={title} className="mb-5">
        <h2 className="mb-1.5 text-sm font-bold uppercase tracking-wide text-emerald-800">
          {title}
        </h2>
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{body}</p>
      </section>
    ) : null;

  return (
    <div className="mx-auto max-w-3xl bg-white p-8 text-stone-800 print:p-0">
      <div className="mb-6 flex items-start justify-between border-b-2 border-emerald-800 pb-4 print:hidden">
        <p className="text-sm text-stone-500">{a.title}</p>
        <PrintButton label={a.print} />
      </div>

      <header className="mb-8 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-emerald-950">
          DELALA–AXUM
        </h1>
        <p className="mt-1 text-sm font-semibold uppercase tracking-widest text-emerald-700">
          {a.title}
        </p>
        <p className="mt-1 text-xs text-stone-500">
          Axum, Tigray, Ethiopia — Local Labor &amp; Job Brokerage
        </p>
      </header>

      <section className="mb-6">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-800">
          {a.listTitle}
        </h2>
        <table className="w-full border-collapse text-sm">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k} className="border-b border-stone-200">
                <td className="w-44 py-1.5 pr-4 font-semibold text-stone-500">{k}</td>
                <td className="py-1.5">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {clause(a.responsibilities, c.responsibilities)}
      {clause(a.employerDuties, c.employerDuties)}
      {clause(a.employeeDuties, c.employeeDuties)}
      {clause(a.terminationClause, c.terminationClause)}
      {clause(a.disputeClause, c.disputeClause)}
      {clause(a.brokerDuty, c.brokerDuty)}

      {c.amendments.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-800">
            {a.amendments}
          </h2>
          <ul className="list-inside list-disc space-y-1 text-sm">
            {c.amendments.map((am) => (
              <li key={am.id}>
                <span className="font-semibold">{am.date}</span> — {am.note}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-8">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-800">
          {a.signatures}
        </h2>
        <div className="grid grid-cols-2 gap-8">
          <div>
            <p className="mb-6 text-sm font-semibold">{a.worker}: {c.worker}</p>
            <div className="border-t border-stone-400 pt-1 text-xs text-stone-500">
              {c.workerSigned ? `Signed ${c.signedAt ?? ""}` : "Not signed"}
            </div>
          </div>
          <div>
            <p className="mb-6 text-sm font-semibold">{a.employer}: {c.employer}</p>
            <div className="border-t border-stone-400 pt-1 text-xs text-stone-500">
              {c.employerSigned ? `Signed ${c.signedAt ?? ""}` : "Not signed"}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200 pt-3 text-center text-[11px] text-stone-400">
        DELALA–Axum · Secure • Transparent • Reliable · Axum, Tigray, Ethiopia
      </footer>
    </div>
  );
}
