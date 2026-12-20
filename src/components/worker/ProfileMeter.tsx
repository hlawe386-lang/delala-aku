export default function ProfileMeter({ percent, label }: { percent: number; label: string }) {
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-stone-600">{label}</span>
        <span className="font-black text-brand-700">{percent}%</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-gold-400 transition-all duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
