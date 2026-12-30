export default function WorkspaceLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6" aria-busy="true">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-6 w-64 rounded-lg skeleton-shimmer" />
            <div className="h-3.5 w-80 max-w-full rounded skeleton-shimmer" />
          </div>
          <div className="flex gap-2">
            <div className="h-8 w-28 rounded-lg skeleton-shimmer" />
            <div className="h-8 w-24 rounded-lg skeleton-shimmer" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-8 w-44 rounded-lg skeleton-shimmer" />
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-9 w-48 rounded-xl skeleton-shimmer" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5">
          <div className="h-5 w-56 rounded skeleton-shimmer" />
          <div className="h-10 w-full rounded-xl skeleton-shimmer" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-10 rounded-xl skeleton-shimmer" />
            <div className="h-10 rounded-xl skeleton-shimmer" />
          </div>
          <div className="h-28 w-full rounded-xl skeleton-shimmer" />
          <div className="h-10 w-full rounded-xl skeleton-shimmer" />
        </div>
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="h-5 w-64 rounded skeleton-shimmer" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 w-full rounded-xl skeleton-shimmer" />
          ))}
        </div>
      </div>
    </div>
  );
}
