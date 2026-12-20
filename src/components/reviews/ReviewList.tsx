import { Star } from "lucide-react";
import type { Dict } from "@/lib/i18n";

export function Stars({ rating, size = "h-3.5 w-3.5" }: { rating: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${n <= Math.round(rating) ? "fill-gold-400 text-gold-400" : "text-stone-300"}`}
        />
      ))}
    </span>
  );
}

export default function ReviewList({
  reviews,
  labels,
}: {
  reviews: { rating: number; comment: string | null; reviewer: { fullName: string } | string; date: string | null }[];
  labels: Dict["reviews"];
}) {
  if (reviews.length === 0) {
    return <p className="text-xs text-stone-400">{labels.noReviews}</p>;
  }
  return (
    <ul className="mt-2 space-y-2">
      {reviews.map((r, i) => (
        <li key={i} className="rounded-lg bg-stone-50 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <Stars rating={r.rating} />
            <span className="text-[11px] font-bold text-stone-600">
              {typeof r.reviewer === "string" ? r.reviewer : r.reviewer.fullName}
            </span>
            {r.date && <span className="text-[10px] text-stone-400">{r.date}</span>}
          </div>
          {r.comment && (
            <p className="mt-1 text-xs leading-relaxed text-stone-600">{r.comment}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
