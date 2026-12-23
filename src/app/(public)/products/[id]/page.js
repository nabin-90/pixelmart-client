"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FileArchive,
  FileText,
  HardDrive,
  RotateCcw,
  SearchX,
  Tag,
  TriangleAlert,
} from "lucide-react";

import AddToCartButton from "@/app/components/products/AddToCartButton";
import EmptyState from "@/app/components/products/EmptyState";
import ProductReviews from "@/app/components/reviews/ProductReviews";
import StarsRating from "@/app/components/reviews/StarsRating";
import { Button } from "@/app/components/ui/button";
import { apiGet } from "@/lib/api-client";
import { formatFileSize, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

function ProductDetailsContent({ id }) {
  const [retryNonce, setRetryNonce] = useState(0);
  const [result, setResult] = useState({ key: null, product: null, error: null });
  const requestKey = `${id}#${retryNonce}`;
  const isCurrent = result.key === requestKey;
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(`/products/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((data) => {
        if (cancelled) return;

        if (
          !data ||
          typeof data !== "object" ||
          Array.isArray(data) ||
          typeof data.name !== "string" ||
          !data.name.trim() ||
          typeof data.thumbnail !== "string" ||
          !data.thumbnail.trim()
        ) {
          throw new Error(
            "The product response is incomplete. Please try again."
          );
        }

        setResult({
          key: requestKey,
          product: {
            ...data,
            previewImages: Array.isArray(data.previewImages)
              ? data.previewImages.filter(
                  (url) => typeof url === "string" && url.trim()
                )
              : [],
            tags: Array.isArray(data.tags) ? data.tags : [],
          },
          error: null,
        });
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            product: null,
            error: { status: err?.status ?? 0, message: err?.message || "Could not load this product." },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [id, requestKey]);

  // After a review mutation, re-read the product so the header
  // averageRating/reviewCount reflect the server-recomputed values.
  const refreshProductRating = async () => {
    try {
      const data = await apiGet(`/products/${encodeURIComponent(id)}`);
      if (!data || typeof data !== "object") return;
      setResult((prev) =>
        prev.product
          ? {
              ...prev,
              product: {
                ...prev.product,
                averageRating: data.averageRating ?? prev.product.averageRating,
                reviewCount: data.reviewCount ?? prev.product.reviewCount,
              },
            }
          : prev
      );
    } catch {
      // The review mutation itself already succeeded; a failed
      // header refresh only delays the aggregate display update.
    }
  };

  if (!isCurrent) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true">
        <div className="h-5 w-44 animate-pulse rounded-md bg-ink/10" />
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="aspect-[4/3] animate-pulse rounded-2xl bg-sand" />
            <div className="mt-4 flex gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 w-24 animate-pulse rounded-xl bg-sand" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-6 w-32 animate-pulse rounded-full bg-ink/10" />
            <div className="h-10 w-4/5 animate-pulse rounded-lg bg-ink/10" />
            <div className="h-5 w-1/2 animate-pulse rounded-md bg-ink/10" />
            <div className="h-24 animate-pulse rounded-2xl bg-ink/10" />
            <div className="h-12 w-48 animate-pulse rounded-md bg-ink/10" />
          </div>
        </div>
      </section>
    );
  }

  if (result.error) {
    const isNotFound = result.error.status === 404 || result.error.status === 400;
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-ink/10 bg-white">
          {isNotFound ? (
            <EmptyState
              icon={SearchX}
              title="Product not found"
              description="This product may not exist, has not been approved yet, or has been archived."
            >
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/products">Browse Products</Link>
              </Button>
            </EmptyState>
          ) : (
            <EmptyState
              icon={TriangleAlert}
              title="Couldn't load this product"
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

  const product = result.product;
  const images = [
    product.thumbnail,
    ...(product.previewImages || []).filter((url) => url !== product.thumbnail),
  ];
  const hasDiscount =
    product.discountPrice != null && product.discountPrice < product.regularPrice;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.finalPrice / product.regularPrice) * 100)
    : 0;
  const sellerInitial = (product.sellerName || "S").trim().charAt(0).toUpperCase();

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition-colors hover:text-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to products
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ink/10 bg-sand">
            <Image
              src={images[selectedImage]}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
              priority
            />
            {hasDiscount && discountPercent > 0 && (
              <span className="absolute top-4 right-4 rounded-full bg-lime-pop px-3 py-1.5 text-sm font-extrabold text-ink shadow-sm">
                Save {discountPercent}%
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {images.map((url, index) => (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-pressed={selectedImage === index}
                  aria-label={`Preview ${index + 1}`}
                  className={cn(
                    "relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border bg-sand transition-all focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none",
                    selectedImage === index
                      ? "border-primary ring-2 ring-primary/40"
                      : "border-ink/10 opacity-70 hover:opacity-100"
                  )}
                >
                  <Image
                    src={url}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-bold tracking-wide text-primary uppercase">
            {product.categoryName}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-2.5 text-sm text-ink/60">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-extrabold text-primary"
              >
                {sellerInitial}
              </span>
              by{" "}
              {product.sellerId ? (
                <Link
                  href={`/sellers/${product.sellerId}`}
                  aria-label={`View seller profile for ${product.sellerName}`}
                  className="rounded font-bold text-ink underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
                >
                  {product.sellerName}
                </Link>
              ) : (
                <span className="font-bold text-ink">{product.sellerName}</span>
              )}
            </span>
            {product.averageRating > 0 ? (
              <span className="inline-flex items-center gap-2">
                <StarsRating rating={product.averageRating} showValue />
                {(product.reviewCount ?? 0) > 0 && (
                  <span className="text-sm font-medium text-ink/50">
                    ({product.reviewCount}{" "}
                    {product.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                )}
              </span>
            ) : (
              <span className="text-sm font-medium text-ink/45">No ratings yet</span>
            )}
          </div>

          <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-extrabold tracking-tight text-ink">
                {formatPrice(product.finalPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg font-medium text-ink/40 line-through">
                    {formatPrice(product.regularPrice)}
                  </span>
                  <span className="rounded-full bg-lime-pop/60 px-2.5 py-1 text-xs font-extrabold text-ink">
                    Save {discountPercent}%
                  </span>
                </>
              )}
            </div>
            <p className="mt-2 text-sm text-ink/55">
              {product.shortDescription}
            </p>
            <AddToCartButton productId={product.id} productName={product.name} />
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-ink/10 bg-white p-4">
              <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink/50 uppercase">
                <FileArchive className="h-4 w-4 text-primary" aria-hidden="true" />
                File type
              </dt>
              <dd className="mt-1.5 font-bold text-ink">{product.fileType || "—"}</dd>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-4">
              <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink/50 uppercase">
                <HardDrive className="h-4 w-4 text-primary" aria-hidden="true" />
                File size
              </dt>
              <dd className="mt-1.5 font-bold text-ink">
                {formatFileSize(product.fileSize)}
              </dd>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-4">
              <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink/50 uppercase">
                <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                Software
              </dt>
              <dd className="mt-1.5 font-bold text-ink">{product.software || "—"}</dd>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-4">
              <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink/50 uppercase">
                <Tag className="h-4 w-4 text-primary" aria-hidden="true" />
                Category
              </dt>
              <dd className="mt-1.5 font-bold text-ink">{product.categoryName}</dd>
            </div>
          </dl>

          {product.tags?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-ink/5 px-3 py-1.5 text-xs font-semibold text-ink/65"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-extrabold tracking-tight text-ink">
            About this product
          </h2>
          <p className="mt-4 leading-relaxed whitespace-pre-line text-ink/70">
            {product.description}
          </p>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-extrabold tracking-tight text-ink">Reviews</h2>
          <div className="mt-5">
            <ProductReviews
              productId={product.id || id}
              product={product}
              onProductRefresh={refreshProductRating}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ProductDetailsPage() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";
  return <ProductDetailsContent key={id} id={id} />;
}
