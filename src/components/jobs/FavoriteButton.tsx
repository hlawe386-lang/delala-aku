"use client";

import { useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleFavorite } from "@/app/actions";

export default function FavoriteButton({
  jobId,
  initial,
  label,
}: {
  jobId: string;
  initial: boolean;
  label: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={pending}
      onClick={() => startTransition(() => toggleFavorite(jobId))}
      className={`rounded-full p-1.5 transition ${
        initial
          ? "text-red-500"
          : "text-stone-300 hover:bg-red-50 hover:text-red-400"
      }`}
    >
      <Heart className={`h-4 w-4 ${initial ? "fill-red-500" : ""}`} />
    </button>
  );
}
