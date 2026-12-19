import { Construction } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export default function EmptyState({
  title,
  message,
  icon: Icon = Construction,
}: {
  title: string;
  message: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-200 bg-white/60 px-6 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="mt-4 text-lg font-bold text-emerald-950">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-stone-500">{message}</p>
    </div>
  );
}
