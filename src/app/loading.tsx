export default function HomeLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6" aria-busy="true">
      {/* Hero Skeleton */}
      <div className="rounded-2xl bg-slate-900/95 p-6 sm:p-8 space-y-4">
        <div className="flex gap-2">
          <div className="h-6 w-48 rounded-full bg-slate-700 animate-pulse" />
          <div className="h-6 w-44 rounded-full bg-slate-700 animate-pulse" />
        </div>
        <div className="h-9 w-3/4 max-w-2xl rounded-xl bg-slate-700 animate-pulse" />
        <div className="h-4 w-2/3 max-w-xl rounded-lg bg-slate-800 animate-pulse" />
        <div className="flex gap-3 pt-2">
          <div className="h-10 w-44 rounded-xl bg-emerald-700/60 animate-pulse" />
          <div className="h-10 w-36 rounded-xl bg-slate-700 animate-pulse" />
        </div>
      </div>

      {/* 5 KPI Cards Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="h-3.5 w-28 rounded skeleton-shimmer" />
            <div className="h-8 w-20 rounded-lg skeleton-shimmer" />
            <div className="h-3 w-32 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>

      {/* Map + Inspector Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex justify-between">
            <div className="h-5 w-60 rounded skeleton-shimmer" />
            <div className="h-7 w-36 rounded-xl skeleton-shimmer" />
          </div>
          <div className="h-[500px] w-full rounded-xl skeleton-shimmer" />
        </div>
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="h-4 w-40 rounded skeleton-shimmer" />
          <div className="h-7 w-56 rounded-lg skeleton-shimmer" />
          <div className="h-3 w-full rounded-full skeleton-shimmer" />
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-16 rounded-xl skeleton-shimmer" />
            <div className="h-16 rounded-xl skeleton-shimmer" />
            <div className="h-16 rounded-xl skeleton-shimmer" />
          </div>
          <div className="space-y-2.5 pt-2">
            <div className="h-16 rounded-xl skeleton-shimmer" />
            <div className="h-16 rounded-xl skeleton-shimmer" />
            <div className="h-16 rounded-xl skeleton-shimmer" />
          </div>
        </div>
      </div>

      {/* Charts Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5">
          <div className="h-5 w-72 rounded skeleton-shimmer mb-4" />
          <div className="h-64 w-full rounded-xl skeleton-shimmer" />
        </div>
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5">
          <div className="h-5 w-52 rounded skeleton-shimmer mb-4" />
          <div className="h-64 w-full rounded-xl skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
