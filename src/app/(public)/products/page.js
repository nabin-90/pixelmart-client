"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  PackageSearch,
  RotateCcw,
  SlidersHorizontal,
  TriangleAlert,
} from "lucide-react";

import EmptyState from "@/app/components/products/EmptyState";
import ProductFilters from "@/app/components/products/ProductFilters";
import ProductGrid from "@/app/components/products/ProductGrid";
import ProductSearch from "@/app/components/products/ProductSearch";
import { ProductGridSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import PaginationControls from "@/app/components/ui/PaginationControls";
import { apiGet, apiGetWithPagination } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const FILTER_KEYS = ["category", "categoryId", "minPrice", "maxPrice", "minRating", "fileType", "sort"];
const PAGE_SIZE = 12;

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const values = {
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    minRating: searchParams.get("minRating") || "",
    fileType: searchParams.get("fileType") || "",
    sort: searchParams.get("sort") || "recently-added",
  };

  const [categories, setCategories] = useState([]);
  const [retryNonce, setRetryNonce] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // Page lives in the URL (?page=); anything invalid falls back to 1
  // and the fixed PAGE_SIZE is always sent explicitly.
  const rawPage = Number.parseInt(searchParams.get("page") || "", 10);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const apiParams = new URLSearchParams(paramsKey);
  apiParams.set("page", String(page));
  apiParams.set("size", String(PAGE_SIZE));
  const apiQuery = apiParams.toString();

  // Result is keyed to the request that produced it, so stale data is
  // detectable without synchronously setting state in an effect.
  const [result, setResult] = useState({
    key: null,
    products: null,
    pagination: null,
    error: "",
  });
  const requestKey = `${apiQuery}#${retryNonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading =
    !isCurrent && result.products === null;

  useEffect(() => {
    const controller = new AbortController();
    apiGet("/categories", { signal: controller.signal })
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {
        // Category filter simply stays limited to "All" if this fails;
        // product fetching reports its own errors separately.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGetWithPagination(`/products?${apiQuery}`, {
      signal: controller.signal,
    })
      .then(({ data, pagination }) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            products: Array.isArray(data) ? data : [],
            pagination: pagination || null,
            error: "",
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            products: null,
            pagination: null,
            error: err?.message || "Could not load products. Please try again.",
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [apiQuery, requestKey]);

  const buildUrl = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products", { scroll: false });
  };

  // Every search/filter/sort change resets pagination to page 1
  // (page param removed => server default page 1).
  const handleSearch = (value) =>
    buildUrl({ search: value || null, page: null });

  const handleApplyFilters = ({ category, sort, minPrice, maxPrice, minRating, fileType }) => {
    buildUrl({
      category: category || null,
      categoryId: null,
      sort: sort && sort !== "recently-added" ? sort : null,
      minPrice: minPrice || null,
      maxPrice: maxPrice || null,
      minRating: minRating || null,
      fileType: fileType || null,
      page: null,
    });
    setShowFilters(false);
  };

  const handleResetFilters = () => {
    const updates = Object.fromEntries(FILTER_KEYS.map((key) => [key, null]));
    buildUrl({ ...updates, page: null });
  };

  const handlePageChange = (nextPage) => {
    buildUrl({ page: nextPage > 1 ? String(nextPage) : null });
  };

  const hasActiveFilters =
    FILTER_KEYS.some((key) => searchParams.has(key)) || page > 1;
  const showError = isCurrent && result.error;
  const pagination = isCurrent ? result.pagination : null;
  const totalPages = pagination?.totalPages ?? 0;
  const isOutOfRangePage =
    isCurrent &&
    pagination &&
    pagination.totalCount > 0 &&
    page > totalPages;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-10 pb-20 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Explore{" "}
          <span className="font-display font-normal text-primary italic">
            Products
          </span>
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink/60">
          Templates, UI kits, source code, graphics, ebooks and more from
          independent creators.
        </p>
      </div>

      <div className="mt-6">
        <ProductSearch
          key={values.search}
          initialValue={values.search}
          onSearch={handleSearch}
        />
      </div>

      <button
        type="button"
        onClick={() => setShowFilters((v) => !v)}
        aria-expanded={showFilters}
        className="mt-5 flex h-11 items-center gap-2 rounded-full border border-ink/15 bg-white px-5 text-sm font-bold text-ink shadow-sm lg:hidden"
      >
        <SlidersHorizontal className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
        Filters &amp; sorting
        <ChevronDown
          className={cn("h-4 w-4 transition-transform", showFilters && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[280px_1fr]">
        <aside className={cn(showFilters ? "block" : "hidden", "lg:block")}>
          <ProductFilters
            key={paramsKey}
            categories={categories}
            values={values}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
          />
        </aside>

        <div aria-busy={isInitialLoading || !isCurrent}>
          {showError ? (
            <div className="rounded-2xl border border-ink/10 bg-white">
              <EmptyState
                icon={TriangleAlert}
                title="Couldn't load products"
                description={result.error}
              >
                <Button
                  type="button"
                  onClick={() => setRetryNonce((n) => n + 1)}
                  className="h-11 rounded-full px-6 font-bold"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Try again
                </Button>
              </EmptyState>
            </div>
          ) : isInitialLoading ? (
            <ProductGridSkeleton count={6} />
          ) : isOutOfRangePage ? (
            <div className="rounded-2xl border border-ink/10 bg-white">
              <EmptyState
                icon={PackageSearch}
                title="That page doesn't exist"
                description={`There are ${pagination.totalCount} matching ${
                  pagination.totalCount === 1 ? "product" : "products"
                } across ${totalPages} ${
                  totalPages === 1 ? "page" : "pages"
                }. Head back to the first page.`}
              >
                <Button
                  type="button"
                  onClick={() => handlePageChange(1)}
                  className="h-11 rounded-full px-6 font-bold"
                >
                  Go to page 1
                </Button>
              </EmptyState>
            </div>
          ) : result.products && result.products.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-white">
              <EmptyState
                icon={PackageSearch}
                title="No products found"
                description={
                  values.search
                    ? `Nothing matches “${values.search}”${hasActiveFilters ? " with the current filters" : ""}. Try a different search or reset the filters.`
                    : "Try adjusting your filters — new approved products are added regularly."
                }
              >
                {values.search && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleSearch("")}
                    className="h-11 rounded-full px-6 font-semibold"
                  >
                    Clear search
                  </Button>
                )}
                {hasActiveFilters && (
                  <Button
                    type="button"
                    onClick={handleResetFilters}
                    className="h-11 rounded-full px-6 font-bold"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Reset filters
                  </Button>
                )}
              </EmptyState>
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm font-medium text-ink/55" aria-live="polite">
                {pagination
                  ? `Showing ${
                      pagination.totalCount === 0
                        ? 0
                        : (pagination.page - 1) * pagination.pageSize + 1
                    }–${Math.min(
                      pagination.page * pagination.pageSize,
                      pagination.totalCount
                    )} of ${pagination.totalCount} ${
                      pagination.totalCount === 1 ? "product" : "products"
                    }`
                  : `${result.products?.length}{" "}
                {result.products?.length === 1 ? "product" : "products"}`}
                {values.search && (
                  <>
                    {" "}
                    for “<span className="font-semibold text-ink">{values.search}</span>”
                  </>
                )}
                {!isCurrent && " — updating…"}
              </p>
              <div
                className={cn(
                  "transition-opacity duration-200",
                  !isCurrent && "pointer-events-none opacity-50"
                )}
              >
                <ProductGrid products={result.products || []} />
              </div>
              {result.pagination && (
                <PaginationControls
                  page={result.pagination.page}
                  totalPages={result.pagination.totalPages}
                  onPageChange={handlePageChange}
                  disabled={!isCurrent}
                  ariaLabel="Product pages"
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function ExploreFallback() {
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

export default function ExploreProductsPage() {
  return (
    <Suspense fallback={<ExploreFallback />}>
      <ExploreContent />
    </Suspense>
  );
}
