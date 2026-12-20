const STEPS = ["APPLIED", "SHORTLISTED", "INTERVIEW", "HIRED"] as const;

export default function StatusTimeline({ status }: { status: string }) {
  const upper = status.toUpperCase();
  const rejected = upper === "REJECTED";
  const activeIdx = STEPS.indexOf(upper as (typeof STEPS)[number]);

  return (
    <div className="mt-3">
      {rejected ? (
        <p className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-red-600">
          ✕ Application not accepted
        </p>
      ) : (
        <div className="flex items-center gap-1">
          {STEPS.map((s, i) => {
            const done = i <= activeIdx;
            const current = i === activeIdx;
            return (
              <div key={s} className="flex flex-1 items-center gap-1">
                <div className="flex flex-col items-center">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      done ? "bg-brand-600" : "bg-stone-200"
                    } ${current ? "ring-4 ring-brand-100" : ""}`}
                  />
                  <span
                    className={`mt-1 text-[9px] font-bold uppercase tracking-wide ${
                      done ? "text-brand-700" : "text-stone-400"
                    }`}
                  >
                    {s.replace("_", " ").toLowerCase()}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`mb-3 h-0.5 flex-1 rounded ${i < activeIdx ? "bg-brand-500" : "bg-stone-200"}`} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
