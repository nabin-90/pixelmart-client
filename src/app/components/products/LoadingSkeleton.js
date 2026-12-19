export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-sand" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-4/5 animate-pulse rounded-md bg-ink/10" />
        <div className="h-4 w-2/5 animate-pulse rounded-md bg-ink/10" />
        <div className="h-4 w-1/3 animate-pulse rounded-md bg-ink/10" />
        <div className="h-6 w-1/2 animate-pulse rounded-md bg-ink/10" />
        <div className="h-11 w-full animate-pulse rounded-full bg-ink/10" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading products"
      className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white p-4"
        >
          <div className="h-14 w-14 shrink-0 animate-pulse rounded-xl bg-sand" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/2 animate-pulse rounded-md bg-ink/10" />
            <div className="h-3.5 w-1/3 animate-pulse rounded-md bg-ink/10" />
          </div>
          <div className="h-8 w-20 animate-pulse rounded-full bg-ink/10" />
        </div>
      ))}
    </div>
  );
}
