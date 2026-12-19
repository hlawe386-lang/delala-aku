export const instant = false;

import { cookies } from "next/headers";
import { CheckCircle2, Handshake, ShieldCheck } from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import RegisterShell from "@/components/register/RegisterShell";
import BrokerForm from "@/components/register/BrokerForm";

const benefits = [
  "brokerBenefitId",
  "brokerBenefitReferrals",
  "brokerBenefitCommission",
  "brokerBenefitReports",
] as const;

export default async function BrokerRegisterPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const r = t.register;

  return (
    <RegisterShell
      logo={t.tagline}
      title={r.brokerTitle}
      subtitle={r.brokerSubtitle}
      backHref="/register"
      backLabel={t.nav.home}
      side={
        <aside className="h-fit rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-emerald-950">
            <Handshake className="h-5 w-5 text-sky-600" />
            {r.workerBenefits}
          </h3>
          <ul className="mt-4 space-y-3">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-2 text-sm text-stone-600">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                {r[b as keyof typeof r] as string}
              </li>
            ))}
          </ul>
          <p className="mt-5 flex items-center gap-1.5 rounded-xl bg-sky-50 p-3 text-xs leading-relaxed text-sky-800">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {r.required}
          </p>
        </aside>
      }
    >
      <BrokerForm t={t} />
    </RegisterShell>
  );
}
