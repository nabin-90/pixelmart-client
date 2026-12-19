import { ProductGridSkeleton } from "@/app/components/products/LoadingSkeleton";

export default function ProductsLoading() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-10 pb-20 sm:px-6 lg:px-8">
      <div aria-busy="true" className="animate-pulse">
        <div className="h-9 w-64 rounded-lg bg-ink/10" />
        <div className="mt-3 h-5 w-96 max-w-full rounded-lg bg-ink/10" />
        <div className="mt-6 h-14 w-full max-w-xl rounded-full bg-ink/10" />
      </div>
      <div className="mt-8">
        <ProductGridSkeleton count={6} />
      </div>
    </section>
  );
}
