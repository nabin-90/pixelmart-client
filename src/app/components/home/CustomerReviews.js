"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  MessageSquareQuote,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";

import EmptyState from "@/app/components/products/EmptyState";
import StarsRating from "@/app/components/reviews/StarsRating";
import UserAvatar from "@/app/components/dashboard/UserAvatar";
import { Button } from "@/app/components/ui/button";
import Reveal from "@/app/components/ui/Reveal";
import { apiGet } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

/**
 * Homepage customer reviews. Shows only genuine reviews returned
 * by GET /reviews/featured (verified paid buyers on public
 * products) — never seeded or fabricated content. With no reviews
 * yet, an honest empty state is shown instead.
 */
function useFeaturedReviews() {
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState({
    key: null,
    reviews: null,
    error: "",
  });

  const requestKey = `featured-reviews-${retryCount}`;
  const isCurrent = result.key === requestKey;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    apiGet("/reviews/featured", { signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            reviews: Array.isArray(data) ? data.slice(0, 4) : [],
            error: "",
          });
        }
      })
      .catch((error) => {
        if (!cancelled && error?.name !== "AbortError") {
          setResult({
            key: requestKey,
            reviews: null,
            error: error?.message || "Could not load customer reviews.",
          });
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey]);

  return {
    reviews: isCurrent ? result.reviews : null,
    error: isCurrent ? result.error : "",
    isLoading: !isCurrent,
    retry: () => setRetryCount((count) => count + 1),
  };
}

function ReviewCard({ review }) {
  const product = review.product || {};
  const reviewerName = review.reviewer?.name || "Verified buyer";

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-ink/5">
      <div className="flex items-center justify-between gap-3">
        <StarsRating rating={review.rating} />
        <span className="inline-flex items-center gap-1 rounded-full bg-lime-pop/60 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink uppercase ring-1 ring-lime-pop">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Verified buyer
        </span>
      </div>

      <p className="mt-4 line-clamp-4 min-h-[96px] text-[15px] leading-relaxed text-ink/75">
        “{review.comment}”
      </p>

      <div className="mt-auto border-t border-ink/10 pt-5">
        <div className="flex items-center gap-3">
          <UserAvatar user={review.reviewer || {}} />
          <span className="min-w-0">
            <span className="block truncate font-bold text-ink">{reviewerName}</span>
            <span className="block text-xs text-ink/50">
              {formatDate(review.createdAt)}
            </span>
          </span>
        </div>

        {product.id && (
          <Link
            href={`/products/${product.id}`}
            aria-label={`View ${product.name || "product"}`}
            className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-sand/60 px-3.5 py-2.5 text-sm font-semibold text-ink transition-colors group-hover:bg-sand focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            <span className="min-w-0 truncate">{product.name || "Product"}</span>
            <ArrowUpRight
              size={17}
              className="shrink-0 text-brand transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        )}
      </div>
    </article>
  );
}

function ReviewSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="min-h-[265px] animate-pulse rounded-2xl border border-ink/10 bg-white p-6"
        >
          <div className="h-4 w-28 rounded bg-ink/10" />
          <div className="mt-5 h-3.5 w-full rounded bg-ink/10" />
          <div className="mt-2.5 h-3.5 w-5/6 rounded bg-ink/10" />
          <div className="mt-2.5 h-3.5 w-2/3 rounded bg-ink/10" />
          <div className="mt-8 flex items-center gap-3">
            <div className="size-10 rounded-full bg-ink/10" />
            <div className="h-4 w-24 rounded bg-ink/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CustomerReviews() {
  const { reviews, error, isLoading, retry } = useFeaturedReviews();

  return (
    <section
      aria-labelledby="customer-reviews-heading"
      className="border-y border-ink/10 bg-white/50 px-4 py-20 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand">
              <BadgeCheck size={14} />
              Verified buyers
            </span>

            <h2
              id="customer-reviews-heading"
              className="mt-5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
            >
              What buyers
              <span className="font-display font-normal italic text-brand">
                {" "}are saying.
              </span>
            </h2>

            <p className="mt-4 max-w-xl leading-7 text-ink/65">
              Real reviews from buyers who purchased on PixelMart — every
              review is tied to a paid order.
            </p>
          </div>
        </Reveal>

        <div className="mt-10">
          {isLoading ? (
            <ReviewSkeleton />
          ) : error ? (
            <div className="rounded-2xl border border-ink/10 bg-white">
              <EmptyState
                icon={TriangleAlert}
                title="Couldn't load customer reviews"
                description={error}
              >
                <Button
                  type="button"
                  onClick={retry}
                  className="h-11 rounded-full px-6 font-bold"
                >
                  <RotateCcw size={16} />
                  Try again
                </Button>
              </EmptyState>
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-white">
              <EmptyState
                icon={MessageSquareQuote}
                title="No customer reviews yet"
                description="Reviews from verified buyers will appear here as soon as customers share their first experiences."
              >
                <Button asChild className="h-11 rounded-full px-6 font-bold">
                  <Link href="/products">
                    Explore products
                    <ArrowUpRight size={17} />
                  </Link>
                </Button>
              </EmptyState>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
