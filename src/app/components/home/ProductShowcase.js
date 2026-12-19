"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, Flame, RotateCcw, TriangleAlert } from "lucide-react";

import EmptyState from "@/app/components/products/EmptyState";
import { ProductGridSkeleton } from "@/app/components/products/LoadingSkeleton";
import ProductGrid from "@/app/components/products/ProductGrid";
import Reveal from "@/app/components/ui/Reveal";
import { Button } from "@/app/components/ui/button";
import { apiGet } from "@/lib/api-client";

function useShowcaseProducts(endpoint) {
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, products: null, error: "" });
  const requestKey = `${endpoint}#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isLoading = !isCurrent && result.products === null && !result.error;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(endpoint, { signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({ key: requestKey, products: Array.isArray(data) ? data : [], error: "" });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            products: null,
            error: err?.message || "Could not load products.",
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [endpoint, requestKey]);

  return {
    products: result.products,
    isLoading,
    error: isCurrent ? result.error : "",
    retry: () => setNonce((n) => n + 1),
  };
}

function ShowcaseSection({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  titleLead,
  titleAccent,
  description,
  viewAllHref,
  endpoint,
  emptyTitle,
  emptyDescription,
  bordered = false,
}) {
  const { products, isLoading, error, retry } = useShowcaseProducts(endpoint);
  const visible = (products || []).slice(0, 6);

  return (
    <section className={bordered ? "border-b border-border bg-white/50" : ""}>
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-ink/70 uppercase shadow-sm">
                <EyebrowIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {eyebrow}
              </span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl">
                {titleLead}{" "}
                <span className="font-display font-normal text-primary italic">
                  {titleAccent}
                </span>
              </h2>
              <p className="mt-3 max-w-xl leading-relaxed text-pretty text-ink/65">
                {description}
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-full bg-white/70 px-6 font-bold"
            >
              <Link href={viewAllHref}>
                View all products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div className="mt-10">
          {isLoading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <div className="rounded-2xl border border-ink/10 bg-white">
              <EmptyState
                icon={TriangleAlert}
                title="Couldn't load products"
                description={error}
              >
                <Button type="button" onClick={retry} className="h-11 rounded-full px-6 font-bold">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Try again
                </Button>
              </EmptyState>
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-white">
              <EmptyState title={emptyTitle} description={emptyDescription} />
            </div>
          ) : (
            <ProductGrid products={visible} />
          )}
        </div>
      </div>
    </section>
  );
}

export function FeaturedProducts() {
  return (
    <ShowcaseSection
      eyebrow="Hand-picked"
      eyebrowIcon={Award}
      titleLead="Featured"
      titleAccent="products"
      description="Top-rated approved products from independent creators, updated as the marketplace grows."
      viewAllHref="/products?sort=best-selling"
      endpoint="/products/featured"
      emptyTitle="No featured products yet"
      emptyDescription="Approved products will be featured here once sellers publish them."
    />
  );
}

export function TrendingProducts() {
  return (
    <ShowcaseSection
      eyebrow="Best sellers"
      eyebrowIcon={Flame}
      titleLead="Trending"
      titleAccent="now"
      description="The best-selling approved products on PixelMart right now."
      viewAllHref="/products?sort=best-selling"
      endpoint="/products/trending"
      emptyTitle="Nothing trending yet"
      emptyDescription="Once products start selling, the best sellers will appear here."
      bordered
    />
  );
}
