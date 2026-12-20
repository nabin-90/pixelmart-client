"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

import EmptyState from "@/app/components/products/EmptyState";
import { Button } from "@/app/components/ui/button";

export default function SellerProfileError({ error, reset, retry }) {
  const handleRetry = retry || reset;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={TriangleAlert}
          title="Something went wrong"
          description="We couldn't load this seller profile. Please try again — if the problem persists, browse products from the marketplace."
        >
          <Button
            type="button"
            onClick={() => handleRetry?.()}
            className="h-11 rounded-full px-6 font-bold"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-full px-6 font-semibold"
          >
            <Link href="/products">Browse Products</Link>
          </Button>
        </EmptyState>
        {process.env.NODE_ENV === "development" && error?.message && (
          <p className="px-6 pb-8 text-center text-xs break-all text-ink/40">
            {error.message}
          </p>
        )}
      </div>
    </section>
  );
}
