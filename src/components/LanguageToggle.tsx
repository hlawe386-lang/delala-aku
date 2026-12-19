"use client";

import { useRouter } from "next/navigation";
import { LANGUAGES, type Lang } from "@/lib/i18n";
import { setLanguage } from "@/app/actions";

export default function LanguageToggle({
  lang,
  variant = "dark",
}: {
  lang: Lang;
  variant?: "dark" | "light";
}) {
  const router = useRouter();

  async function change(code: Lang) {
    await setLanguage(code);
    router.refresh();
  }

  const onDark = variant === "dark";

  return (
    <div
      className={`flex items-center gap-1 rounded-full border p-1 ${
        onDark
          ? "border-white/20 bg-white/10"
          : "border-stone-200 bg-stone-100"
      }`}
    >
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          onClick={() => change(l.code)}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
            lang === l.code
              ? "bg-amber-400 text-emerald-950"
              : onDark
                ? "text-emerald-50/80 hover:text-white"
                : "text-stone-500 hover:text-emerald-800"
          }`}
        >
          {l.native}
        </button>
      ))}
    </div>
  );
}
