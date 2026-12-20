
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  RotateCcw,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import EmptyState from "@/app/components/products/EmptyState";
import { Button } from "@/app/components/ui/button";
import Reveal from "@/app/components/ui/Reveal";
import { apiGet } from "@/lib/api-client";

function useFeaturedCreators() {
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState({
    key: null,
    sellers: null,
    error: "",
  });

  const requestKey = `featured-creators-${retryCount}`;
  const isCurrent = result.key === requestKey;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    apiGet("/sellers/featured", {
      signal: controller.signal,
    })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            sellers: Array.isArray(data) ? data.slice(0, 4) : [],
            error: "",
          });
        }
      })
      .catch((error) => {
        if (!cancelled && error?.name !== "AbortError") {
          setResult({
            key: requestKey,
            sellers: null,
            error: error?.message || "Could not load creators.",
          });
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey]);

  return {
    sellers: isCurrent ? result.sellers : null,
    error: isCurrent ? result.error : "",
    isLoading: !isCurrent,
    retry: () => setRetryCount((count) => count + 1),
  };
}

function CreatorAvatar({ name, image }) {
  const [imageFailed, setImageFailed] = useState(false);

  const initials =
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join("") || "?";

  return (
    <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-lime-pop text-2xl font-bold text-ink shadow-sm">
      {image && !imageFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={`${name || "Creator"}'s profile`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}

function CreatorCard({ seller }) {
  const productCount = seller.approvedProductCount ?? 0;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-ink/5">
      <Link
        href={`/sellers/${seller.id}`}
        className="flex flex-1 flex-col"
        aria-label={`View ${seller.name || "creator"} profile`}
      >
        <div className="flex items-center justify-between">
          <CreatorAvatar
            name={seller.name}
            image={seller.image}
          />

          <span className="rounded-full bg-lime-pop px-3 py-1 text-xs font-bold text-ink">
            Creator
          </span>
        </div>

        <h3 className="mt-6 text-xl font-bold tracking-tight text-ink transition-colors group-hover:text-brand">
          {seller.name || "Independent Creator"}
        </h3>

        <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-6 text-ink/60">
          {seller.bio?.trim() ||
            "Explore this creator's approved digital products on PixelMart."}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/10 pt-5">
          <span className="text-sm font-semibold text-ink/70">
            {productCount}{" "}
            {productCount === 1 ? "approved product" : "approved products"}
          </span>

          <ArrowUpRight
            size={19}
            className="shrink-0 text-brand transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </div>
      </Link>
    </article>
  );
}

function CreatorSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="min-h-[265px] animate-pulse rounded-2xl border border-ink/10 bg-white p-6"
        >
          <div className="size-20 rounded-full bg-ink/10" />
          <div className="mt-6 h-5 w-2/3 rounded bg-ink/10" />
          <div className="mt-4 h-3 w-full rounded bg-ink/10" />
          <div className="mt-3 h-3 w-4/5 rounded bg-ink/10" />
        </div>
      ))}
    </div>
  );
}

export default function FeaturedCreators() {
  const { sellers, error, isLoading, retry } = useFeaturedCreators();

  return (
    <section
      aria-labelledby="featured-creators-heading"
      className="border-y border-ink/10 bg-white/50 px-4 py-20 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand">
                <Sparkles size={14} />
                Creative community
              </span>

              <h2
                id="featured-creators-heading"
                className="mt-5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
              >
                Meet the creators
                <span className="font-display font-normal italic text-brand">
                  {" "}behind the work.
                </span>
              </h2>

              <p className="mt-4 max-w-xl leading-7 text-ink/65">
                Discover independent creators and explore their
                approved digital products.
              </p>
            </div>

            <Button
              asChild
              variant="outline"
              className="h-11 rounded-full bg-white px-6 font-bold"
            >
              <Link href="/products">
                Explore products
                <ArrowUpRight size={17} />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div className="mt-10">
          {isLoading ? (
            <CreatorSkeleton />
          ) : error ? (
            <div className="rounded-2xl border border-ink/10 bg-white">
              <EmptyState
                icon={TriangleAlert}
                title="Couldn't load creators"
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
          ) : sellers.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-white">
              <EmptyState
                icon={Sparkles}
                title="Creators are on their way"
                description="Creators with approved products will appear here as the PixelMart community grows."
              />
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {sellers.map((seller) => (
                <CreatorCard key={seller.id} seller={seller} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
