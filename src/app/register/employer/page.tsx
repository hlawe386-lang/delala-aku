export const instant = false;

import { cookies } from "next/headers";
import { ShieldCheck, TrendingUp, Users } from "lucide-react";
import { dictionaries, type Lang } from "@/lib/i18n";
import RegisterShell from "@/components/register/RegisterShell";
import EmployerForm from "@/components/register/EmployerForm";

const benefits = [
  { icon: Users, key: "empBenefitTalent" },
  { icon: ShieldCheck, key: "empBenefitVerified" },
  { icon: TrendingUp, key: "empBenefitGrowth" },
] as const;

export default async function EmployerRegisterPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const r = t.register;

  return (
    <RegisterShell
      logo={t.tagline}
      title={r.employerTitle}
      subtitle={r.employerSubtitle}
      backHref="/register"
      backLabel={t.nav.home}
      side={
        <aside className="h-fit rounded-2xl border border-amber-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-emerald-950">{r.employerTitle}</h3>
          <ul className="mt-4 space-y-3">
            {benefits.map(({ icon: Icon, key }) => (
              <li
                key={key}
                className="flex items-center gap-2 text-sm text-stone-600"
              >
                <Icon className="h-4 w-4 shrink-0 text-amber-500" />
                {r[key]}
              </li>
            ))}
          </ul>
        </aside>
      }
    >
      <EmployerForm t={t} />
    </RegisterShell>
  );
}
