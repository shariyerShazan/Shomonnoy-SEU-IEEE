export default function DocsLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6" aria-busy="true">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
        <div className="flex gap-2">
          <div className="h-6 w-40 rounded-full skeleton-shimmer" />
          <div className="h-6 w-48 rounded-full skeleton-shimmer" />
        </div>
        <div className="h-8 w-2/3 rounded-lg skeleton-shimmer" />
        <div className="h-4 w-3/4 rounded skeleton-shimmer" />
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <div className="h-6 w-64 rounded skeleton-shimmer" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 w-full rounded-xl skeleton-shimmer" />
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <div className="h-6 w-56 rounded skeleton-shimmer" />
        <div className="h-48 w-full rounded-xl skeleton-shimmer" />
      </div>
    </div>
  );
}
