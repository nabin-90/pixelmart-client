import Link from "next/link";

import EmptyState from "@/app/components/products/EmptyState";
import { Button } from "@/app/components/ui/button";

/**
 * Segment-level 404 for dashboard routes that explicitly call
 * notFound(). Unmatched URLs continue to use the root not-found page.
 */
export default function DashboardNotFound() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          title="Page not found"
          description="This dashboard page doesn't exist or may have moved."
        >
          <Button asChild className="h-11 rounded-full px-6 font-bold">
            <Link href="/products">Explore products</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-full px-6 font-semibold"
          >
            <Link href="/">Go home</Link>
          </Button>
        </EmptyState>
      </div>
    </section>
  );
}
