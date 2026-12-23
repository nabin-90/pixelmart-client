"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, RotateCcw, Star, TriangleAlert } from "lucide-react";

import StarsRating from "@/app/components/reviews/StarsRating";
import UserAvatar from "@/app/components/dashboard/UserAvatar";
import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiGet } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const RATING_OPTIONS = [
  { value: "", label: "All ratings" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
];

const selectClassName =
  "h-12 w-full appearance-none rounded-xl border border-ink/15 bg-white px-4 pr-10 shadow-none outline-none transition-shadow focus:border-primary focus:ring-4 focus:ring-primary/25";

function FilterField({ id, label, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-ink"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function SelectShell({ id, value, onChange, children }) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClassName}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 h-4.5 w-4.5 -translate-y-1/2 text-ink/45"
        aria-hidden="true"
      />
    </div>
  );
}

export default function SellerReviewsPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [productFilter, setProductFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [products, setProducts] = useState([]);

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, reviews: null, error: null });

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (productFilter) params.set("productId", productFilter);
    if (ratingFilter) params.set("rating", ratingFilter);
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  }, [productFilter, ratingFilter]);

  const requestKey = `seller-reviews${query}#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.reviews === null;
  const hasActiveFilters = Boolean(productFilter || ratingFilter);

  // Populate the product filter from the seller's own products API.
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/seller/products", { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) setProducts(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        // The reviews request below surfaces errors; the filter
        // simply stays with the "All products" option.
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(`/seller/reviews${query}`, { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            reviews: Array.isArray(data) ? data : [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            reviews: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load your product reviews.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey, query]);

  const refresh = () => setNonce((n) => n + 1);

  const clearFilters = () => {
    setProductFilter("");
    setRatingFilter("");
  };

  const shell = (children) => (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Seller dashboard"
        title="Product reviews"
        description="What verified buyers have said about your products. Reviews are read-only for sellers."
      />
      {children}
    </section>
  );

  const filters = (
    <div className="mt-8 grid gap-4 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:grid-cols-2">
      <FilterField id="seller-review-product" label="Product">
        <SelectShell
          id="seller-review-product"
          value={productFilter}
          onChange={setProductFilter}
        >
          <option value="">All products</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </SelectShell>
      </FilterField>
      <FilterField id="seller-review-rating" label="Rating">
        <SelectShell
          id="seller-review-rating"
          value={ratingFilter}
          onChange={setRatingFilter}
        >
          {RATING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectShell>
      </FilterField>
      {hasActiveFilters && (
        <div className="sm:col-span-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-9 rounded-full px-4 font-semibold text-primary hover:text-primary"
          >
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );

  if (result.error && isCurrent && !isInitialLoading) {
    return shell(
      <>
        {filters}
        <div className="mt-6 rounded-2xl border border-ink/10 bg-white">
          <EmptyState
            icon={TriangleAlert}
            title="Couldn't load reviews"
            description={result.error.message}
          >
            {result.error.status === 401 ? (
              <>
                <Button asChild className="h-11 rounded-full px-6 font-bold">
                  <Link href="/login?callbackURL=%2Fdashboard%2Fseller%2Freviews">
                    Log in again
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-full px-6 font-semibold"
                >
                  <Link href={getRoleDashboardPath(user?.role)}>
                    Go to my dashboard
                  </Link>
                </Button>
              </>
            ) : result.error.status === 403 ? (
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href={getRoleDashboardPath(user?.role)}>
                  Go to my dashboard
                </Link>
              </Button>
            ) : (
              <Button
                type="button"
                onClick={refresh}
                className="h-11 rounded-full px-6 font-bold"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Try again
              </Button>
            )}
          </EmptyState>
        </div>
      </>
    );
  }

  const reviews = result.reviews;

  return shell(
    <>
      {filters}
      <div className="mt-6">
        {isInitialLoading ? (
          <ListSkeleton rows={4} />
        ) : !reviews || reviews.length === 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={Star}
              title={hasActiveFilters ? "No matching reviews" : "No reviews yet"}
              description={
                hasActiveFilters
                  ? "No reviews match the selected filters. Try clearing them to see everything."
                  : "When verified buyers review your products, their ratings and comments will appear here."
              }
            >
              {hasActiveFilters ? (
                <Button
                  type="button"
                  onClick={clearFilters}
                  className="h-11 rounded-full px-6 font-bold"
                >
                  Clear filters
                </Button>
              ) : (
                <Button asChild className="h-11 rounded-full px-6 font-bold">
                  <Link href="/dashboard/seller/products">View your products</Link>
                </Button>
              )}
            </EmptyState>
          </div>
        ) : (
          <div
            aria-busy={!isCurrent}
            className={cn("space-y-4", !isCurrent && "opacity-60 transition-opacity")}
          >
            {reviews.map((review) => {
              const product = review.product || {};
              return (
                <article
                  key={review.id}
                  className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-start gap-4">
                    <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                      {product.thumbnail ? (
                        <Image
                          src={product.thumbnail}
                          alt=""
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <div className="min-w-0 flex-1">
                      {product.id ? (
                        <Link
                          href={`/products/${product.id}`}
                          className="font-extrabold tracking-tight text-ink underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
                        >
                          {product.name || "Product"}
                        </Link>
                      ) : (
                        <span className="font-extrabold tracking-tight text-ink">
                          {product.name || "Product"}
                        </span>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <StarsRating rating={review.rating} />
                        <span className="text-sm text-ink/50">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-2.5">
                      <UserAvatar user={review.reviewer || {}} size="sm" />
                      <span className="text-sm font-bold text-ink">
                        {review.reviewer?.name || "Verified buyer"}
                      </span>
                    </span>
                  </div>
                  <p className="mt-3 leading-relaxed whitespace-pre-line text-ink/75">
                    {review.comment}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
