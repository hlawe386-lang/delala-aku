export default function ApplicationsChart({
  data,
  title,
}: {
  data: { label: string; count: number }[];
  title: string;
}) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const total = data.reduce((s, d) => s + d.count, 0);

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-brand-950">{title}</h3>
        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
          {total} total
        </span>
      </div>
      <div className="mt-5 flex h-36 items-end gap-2">
        {data.map((d) => (
          <div key={d.label} className="group flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[10px] font-bold text-stone-500 opacity-0 transition group-hover:opacity-100">
              {d.count}
            </span>
            <div
              className="w-full rounded-t-lg bg-gradient-to-t from-brand-700 to-gold-400 transition-all duration-500 group-hover:from-brand-600 group-hover:to-gold-300"
              style={{ height: `${Math.max((d.count / max) * 100, d.count > 0 ? 6 : 2)}%` }}
              title={`${d.label}: ${d.count}`}
            />
            <span className="text-[10px] font-semibold text-stone-400">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
