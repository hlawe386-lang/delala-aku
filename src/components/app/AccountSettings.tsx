import { BadgeCheck, Globe, User } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";

export default function AccountSettings({
  user,
  lang,
  verified,
  extra,
}: {
  user: { fullName: string; phone: string; role: string };
  lang: Lang;
  verified?: boolean | null;
  extra?: { label: string; value: string }[];
}) {
  return (
    <div className="grid max-w-3xl gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-emerald-950">
          <User className="h-4 w-4 text-emerald-600" />
          Account
        </h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between border-b border-stone-100 pb-2">
            <dt className="text-stone-500">Name</dt>
            <dd className="font-semibold text-emerald-950">{user.fullName}</dd>
          </div>
          <div className="flex justify-between border-b border-stone-100 pb-2">
            <dt className="text-stone-500">Phone</dt>
            <dd className="font-semibold text-emerald-950">{user.phone}</dd>
          </div>
          <div className="flex justify-between border-b border-stone-100 pb-2">
            <dt className="text-stone-500">Role</dt>
            <dd className="font-semibold text-emerald-950">{user.role}</dd>
          </div>
          {verified !== undefined && (
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <dt className="text-stone-500">Verification</dt>
              <dd className="font-semibold text-emerald-950">
                {verified ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                ) : (
                  "Pending"
                )}
              </dd>
            </div>
          )}
          {(extra ?? []).map((r) => (
            <div key={r.label} className="flex justify-between border-b border-stone-100 pb-2">
              <dt className="text-stone-500">{r.label}</dt>
              <dd className="font-semibold text-emerald-950">{r.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-emerald-950">
          <Globe className="h-4 w-4 text-emerald-600" />
          Language
        </h2>
        <p className="mt-3 text-sm text-stone-600">
          Current: <strong>{lang === "en" ? "English" : "ትግርኛ"}</strong>
        </p>
        <div className="mt-3">
          <LanguageToggle lang={lang} variant="light" />
        </div>
        <p className="mt-4 text-xs text-stone-400">
          Interface language applies to your whole session.
        </p>
      </section>
    </div>
  );
}
