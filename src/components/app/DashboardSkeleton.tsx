export default function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#f4f6f5]">
      {/* Sidebar skeleton */}
      <div className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-brand-950 lg:flex">
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <div className="h-11 w-11 animate-pulse rounded-2xl bg-white/10" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-16 animate-pulse rounded bg-white/15" />
            <div className="h-2.5 w-24 animate-pulse rounded bg-white/10" />
          </div>
        </div>
        <div className="mx-5 mb-4 h-px bg-white/10" />
        <div className="flex-1 space-y-2 px-4 pt-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5"
            >
              <div className="h-8 w-8 animate-pulse rounded-lg bg-white/10" />
              <div
                className="h-3 animate-pulse rounded bg-white/10"
                style={{ width: `${55 + ((i * 17) % 35)}%` }}
              />
            </div>
          ))}
        </div>
        <div className="p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
            <div className="h-10 w-10 animate-pulse rounded-full bg-white/10" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-24 animate-pulse rounded bg-white/10" />
              <div className="h-2.5 w-16 animate-pulse rounded bg-white/10" />
            </div>
          </div>
        </div>
      </div>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* header */}
        <div className="flex items-center justify-between border-b border-brand-950/5 bg-white/85 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1 animate-pulse rounded-full bg-gold-300" />
            <div className="space-y-1.5">
              <div className="h-4 w-40 animate-pulse rounded bg-stone-200" />
              <div className="hidden h-2.5 w-56 animate-pulse rounded bg-stone-100 sm:block" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 animate-pulse rounded-full bg-stone-200" />
            <div className="h-8 w-8 animate-pulse rounded-full bg-stone-200" />
            <div className="h-8 w-8 animate-pulse rounded-full bg-stone-200" />
          </div>
        </div>

        {/* content */}
        <main className="flex-1 p-4 sm:p-6">
          {/* stat cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="h-9 w-9 animate-pulse rounded-xl bg-brand-50" />
                  <div className="h-4 w-10 animate-pulse rounded bg-stone-100" />
                </div>
                <div className="mt-3 h-7 w-20 animate-pulse rounded bg-stone-200" />
                <div className="mt-2 h-3 w-24 animate-pulse rounded bg-stone-100" />
              </div>
            ))}
          </div>

          {/* content grid */}
          <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
                <div className="h-4 w-32 animate-pulse rounded bg-stone-200" />
                <div className="mt-4 space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="h-10 w-10 animate-pulse rounded-xl bg-stone-100" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3.5 w-2/3 animate-pulse rounded bg-stone-200" />
                        <div className="h-2.5 w-1/3 animate-pulse rounded bg-stone-100" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
                <div className="h-4 w-28 animate-pulse rounded bg-stone-200" />
                <div className="mt-4 space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-8 animate-pulse rounded-lg bg-stone-100" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
