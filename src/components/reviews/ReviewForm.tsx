"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReview, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";

const initial: ActionResult = { ok: false };

export default function ReviewForm({
  contractId,
  labels,
  compact = false,
}: {
  contractId: string;
  labels: Dict["reviews"];
  compact?: boolean;
}) {
  const [state, formAction, pending] = useActionState(submitReview, initial);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const done = state.ok === true;

  if (done) {
    return (
      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700">
        <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
        {labels.thanks}
      </p>
    );
  }

  return (
    <form action={formAction} className={compact ? "mt-2" : "mt-3 border-t border-stone-100 pt-3"}>
      <input type="hidden" name="contractId" value={contractId} />
      <input type="hidden" name="rating" value={rating} />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-stone-500">{labels.yourRating}</span>
        <div className="flex items-center gap-0.5" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              className="p-0.5 transition hover:scale-110"
              aria-label={`${n} star`}
            >
              <Star
                className={`h-5 w-5 ${
                  n <= (hover || rating)
                    ? "fill-gold-400 text-gold-400"
                    : "text-stone-300"
                }`}
              />
            </button>
          ))}
        </div>
        {!compact && (
          <input
            name="comment"
            placeholder={labels.comment}
            className="min-w-0 flex-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs outline-none focus:border-brand-400"
          />
        )}
        <button
          type="submit"
          disabled={pending || rating === 0}
          className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-600 disabled:opacity-50"
        >
          {labels.submit}
        </button>
      </div>
      {state.error && (
        <p className="mt-1.5 text-[11px] font-semibold text-red-500">{state.error}</p>
      )}
    </form>
  );
}
