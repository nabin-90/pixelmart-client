import { ProductGridSkeleton } from "@/app/components/products/LoadingSkeleton";

export default function SellerProfileLoading() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div aria-busy="true" className="animate-pulse">
        <div className="flex items-center gap-5">
          <div className="h-20 w-20 shrink-0 rounded-full bg-sand" />
          <div className="flex-1 space-y-3">
            <div className="h-8 w-56 max-w-full rounded-lg bg-ink/10" />
            <div className="h-5 w-80 max-w-full rounded-md bg-ink/10" />
          </div>
        </div>
        <div className="mt-10">
          <ProductGridSkeleton count={6} />
        </div>
      </div>
    </section>
  );
}
