"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

export default function ShareButton({
  label,
  copiedLabel,
  shareUrl,
}: {
  label: string;
  copiedLabel: string;
  shareUrl?: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={async () => {
        const url = shareUrl
          ? `${window.location.origin}${shareUrl}`
          : window.location.href;
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          /* clipboard unavailable */
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="rounded-full p-1.5 text-stone-300 transition hover:bg-brand-50 hover:text-brand-600"
    >
      {copied ? <Check className="h-4 w-4 text-brand-600" /> : <Share2 className="h-4 w-4" />}
      <span className="sr-only">{copied ? copiedLabel : label}</span>
    </button>
  );
}
