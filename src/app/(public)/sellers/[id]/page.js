"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Package, RotateCcw, SearchX, TriangleAlert } from "lucide-react";

import UserAvatar from "@/app/components/dashboard/UserAvatar";
import EmptyState from "@/app/components/products/EmptyState";
import { ProductGridSkeleton } from "@/app/components/products/LoadingSkeleton";
import ProductGrid from "@/app/components/products/ProductGrid";
import { Button } from "@/app/components/ui/button";
import { apiGet } from "@/lib/api-client";

function SellerProfileContent({ id }) {
  const [retryNonce, setRetryNonce] = useState(0);
  const [result, setResult] = useState({ key: null, profile: null, error: null });
  const requestKey = `${id}#${retryNonce}`;
  const isCurrent = result.key === requestKey;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(`/sellers/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((data) => {
        if (cancelled) return;

        if (
          !data ||
          typeof data !== "object" ||
          Array.isArray(data) ||
          !data.seller ||
          typeof data.seller !== "object" ||
          !data.seller.id ||
          !Array.isArray(data.products)
        ) {
          throw new Error(
            "The seller profile response is incomplete. Please try again."
          );
        }

        setResult({
          key: requestKey,
          profile: {
            ...data,
            products: data.products,
            seller: {
              ...data.seller,
              name:
                typeof data.seller.name === "string" && data.seller.name.trim()
                  ? data.seller.name
                  : "Seller",
              approvedProductCount:
                Number.isFinite(data.seller.approvedProductCount)
                  ? data.seller.approvedProductCount
                  : data.products.length,
            },
          },
          error: null,
        });
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            profile: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load this seller profile.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [id, requestKey]);

  if (!isCurrent) {
    return (
      <section
        className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        aria-busy="true"
      >
        <div className="flex items-center gap-5">
          <div className="h-20 w-20 shrink-0 animate-pulse rounded-full bg-sand" />
          <div className="flex-1 space-y-3">
            <div className="h-8 w-56 max-w-full animate-pulse rounded-lg bg-ink/10" />
            <div className="h-5 w-80 max-w-full animate-pulse rounded-md bg-ink/10" />
          </div>
        </div>
        <div className="mt-10">
          <ProductGridSkeleton count={6} />
        </div>
      </section>
    );
  }

  if (result.error) {
    const isNotFound =
      result.error.status === 404 || result.error.status === 400;
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-ink/10 bg-white">
          {isNotFound ? (
            <EmptyState
              icon={SearchX}
              title="Seller not found"
              description="This profile may not exist, or the account is not a seller account."
            >
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/products">Browse Products</Link>
              </Button>
            </EmptyState>
          ) : (
            <EmptyState
              icon={TriangleAlert}
              title="Couldn't load this seller"
              description={result.error.message}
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
          )}
        </div>
      </section>
    );
  }

  const { seller, products } = result.profile;
  const productList = Array.isArray(products) ? products : [];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition-colors hover:text-brand-dark focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none rounded"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to products
      </Link>

      <header className="mt-6 rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start gap-5">
          <UserAvatar user={seller} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-3xl font-extrabold tracking-tight text-balance text-ink">
                {seller.name || "Seller"}
              </h1>
              <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-primary uppercase ring-1 ring-primary/25">
                Seller
              </span>
            </div>
            {seller.bio ? (
              <p className="mt-3 max-w-2xl leading-relaxed whitespace-pre-line text-ink/65">
                {seller.bio}
              </p>
            ) : (
              <p className="mt-3 max-w-2xl leading-relaxed text-ink/50">
                This seller hasn&apos;t added a bio yet.
              </p>
            )}
            <p className="mt-4 text-sm font-semibold text-ink/60">
              {seller.approvedProductCount}{" "}
              {seller.approvedProductCount === 1
                ? "approved product"
                : "approved products"}
            </p>
          </div>
        </div>
      </header>

      <h2 className="mt-10 text-2xl font-extrabold tracking-tight text-ink">
        Products by {seller.name || "this seller"}
      </h2>

      {productList.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-white">
          <EmptyState
            icon={Package}
            title="No approved products yet"
            description="This seller's approved products will appear here once they are published."
          >
            <Button asChild className="h-11 rounded-full px-6 font-bold">
              <Link href="/products">Browse Products</Link>
            </Button>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-6">
          <ProductGrid products={productList} />
        </div>
      )}
    </section>
  );
}

export default function SellerProfilePage() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";
  return <SellerProfileContent key={id} id={id} />;
}
