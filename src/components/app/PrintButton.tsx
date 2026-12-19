"use client";

export default function PrintButton({ label = "Print / Save PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600"
    >
      {label}
    </button>
  );
}
