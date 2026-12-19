"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Archive, Eye, PackagePlus, Pencil, RotateCcw, Star, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import ConfirmArchiveDialog from "@/app/components/products/ConfirmArchiveDialog";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import ProductStatusBadge from "@/app/components/products/ProductStatusBadge";
import { Button } from "@/app/components/ui/button";
import { apiDelete, apiGet } from "@/lib/api-client";
import { formatDate, formatPrice } from "@/lib/format";

function PriceCell({ product }) {
  return (
    <div>
      <span className="font-bold text-ink">{formatPrice(product.finalPrice)}</span>
      {product.discountPrice != null &&
        product.discountPrice < product.regularPrice && (
          <span className="ml-2 text-sm font-medium text-ink/40 line-through">
            {formatPrice(product.regularPrice)}
          </span>
        )}
    </div>
  );
}

function RatingCell({ product }) {
  return product.averageRating > 0 ? (
    <span className="inline-flex items-center gap-1 font-semibold text-ink">
      <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
      {Number(product.averageRating).toFixed(1)}
    </span>
  ) : (
    <span className="text-ink/45">—</span>
  );
}

export default function SellerProductsPage() {
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, products: null, error: null });
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [isArchiving, setIsArchiving] = useState(false);

  const requestKey = `seller-products#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.products === null && !result.error;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/seller/products", { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({ key: requestKey, products: Array.isArray(data) ? data : [], error: null });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            products: null,
            error: { status: err?.status ?? 0, message: err?.message || "Could not load your products." },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  const handleConfirmArchive = async () => {
    if (!archiveTarget || isArchiving) return;
    setIsArchiving(true);
    try {
      await apiDelete(`/seller/products/${archiveTarget.id}`, { auth: true });
      toast.success(`“${archiveTarget.name}” archived.`);
      setArchiveTarget(null);
      refresh();
    } catch (err) {
      toast.error(err?.message || "Could not archive this product.");
    } finally {
      setIsArchiving(false);
    }
  };

  const renderActions = (product) => (
    <div className="flex items-center gap-1">
      {product.status === "approved" ? (
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full text-ink/60 hover:text-primary"
        >
          <Link href={`/products/${product.id}`} aria-label={`View ${product.name} publicly`} title="View public page">
            <Eye className="h-4.5 w-4.5" aria-hidden="true" />
          </Link>
        </Button>
      ) : (
        <span
          className="flex h-9 w-9 items-center justify-center text-ink/30"
          title="Public page available after approval"
          aria-label="Public page available after approval"
        >
          <Eye className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
      )}
      <Button
        asChild
        variant="ghost"
        size="icon"
        className="h-9 w-9 rounded-full text-ink/60 hover:text-primary"
      >
        <Link
          href={`/dashboard/seller/products/${product.id}/edit`}
          aria-label={`Edit ${product.name}`}
          title="Edit product"
        >
          <Pencil className="h-4.5 w-4.5" aria-hidden="true" />
        </Link>
      </Button>
      {product.status !== "archived" && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setArchiveTarget(product)}
          aria-label={`Archive ${product.name}`}
          title="Archive product"
          className="h-9 w-9 rounded-full text-ink/60 hover:bg-red-50 hover:text-red-700"
        >
          <Archive className="h-4.5 w-4.5" aria-hidden="true" />
        </Button>
      )}
    </div>
  );

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">My Products</h1>
          <p className="mt-1.5 text-[15px] text-ink/60">
            Manage your listings, pricing, and review status.
          </p>
        </div>
        <Button asChild className="h-11 rounded-full px-6 font-bold shadow-sm">
          <Link href="/dashboard/seller/products/add">
            <PackagePlus className="h-4.5 w-4.5" aria-hidden="true" />
            Add Product
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        {isInitialLoading ? (
          <ListSkeleton rows={4} />
        ) : result.error && isCurrent ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={TriangleAlert}
              title="Couldn't load your products"
              description={result.error.message}
            >
              {result.error.status === 401 ? (
                <Button asChild className="h-11 rounded-full px-6 font-bold">
                  <Link href="/login?callbackURL=%2Fdashboard%2Fseller%2Fproducts">
                    Log in again
                  </Link>
                </Button>
              ) : (
                <Button type="button" onClick={refresh} className="h-11 rounded-full px-6 font-bold">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Try again
                </Button>
              )}
            </EmptyState>
          </div>
        ) : result.products && result.products.length === 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={PackagePlus}
              title="No products yet"
              description="List your first digital product and it will appear here for review."
            >
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/dashboard/seller/products/add">Add your first product</Link>
              </Button>
            </EmptyState>
          </div>
        ) : (
          <div aria-busy={!isCurrent} className={!isCurrent ? "opacity-60 transition-opacity" : ""}>
            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm lg:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/10 bg-sand/60 text-xs font-bold tracking-wide text-ink/55 uppercase">
                    <th scope="col" className="px-5 py-3.5">Product</th>
                    <th scope="col" className="px-5 py-3.5">Category</th>
                    <th scope="col" className="px-5 py-3.5">Price</th>
                    <th scope="col" className="px-5 py-3.5">Sales</th>
                    <th scope="col" className="px-5 py-3.5">Rating</th>
                    <th scope="col" className="px-5 py-3.5">Status</th>
                    <th scope="col" className="px-5 py-3.5">Created</th>
                    <th scope="col" className="px-5 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {result.products.map((product) => (
                    <tr key={product.id} className="border-b border-ink/8 last:border-0">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                            <Image src={product.thumbnail} alt="" fill sizes="56px" className="object-cover" />
                          </span>
                          <span>
                            <span className="block max-w-56 truncate font-bold text-ink">{product.name}</span>
                            {product.rejectionReason && (
                              <span className="mt-0.5 block max-w-64 text-xs font-medium text-red-700">
                                Rejected: {product.rejectionReason}
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-ink/70">{product.categoryName}</td>
                      <td className="px-5 py-3.5"><PriceCell product={product} /></td>
                      <td className="px-5 py-3.5 text-ink/70">{product.totalSales ?? 0}</td>
                      <td className="px-5 py-3.5"><RatingCell product={product} /></td>
                      <td className="px-5 py-3.5"><ProductStatusBadge status={product.status} /></td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">{formatDate(product.createdAt)}</td>
                      <td className="px-5 py-3.5">{renderActions(product)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / tablet cards */}
            <div className="space-y-3 lg:hidden">
              {result.products.map((product) => (
                <article key={product.id} className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="relative h-14 w-18 shrink-0 overflow-hidden rounded-xl bg-sand">
                      <Image src={product.thumbnail} alt="" fill sizes="72px" className="object-cover" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-bold text-ink">{product.name}</h2>
                      <p className="text-sm text-ink/55">{product.categoryName} · {formatDate(product.createdAt)}</p>
                      {product.rejectionReason && (
                        <p className="mt-1 text-xs font-medium text-red-700">Rejected: {product.rejectionReason}</p>
                      )}
                    </div>
                    <ProductStatusBadge status={product.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3">
                    <div className="flex items-center gap-4 text-sm">
                      <PriceCell product={product} />
                      <span className="text-ink/55">{product.totalSales ?? 0} sales</span>
                      <RatingCell product={product} />
                    </div>
                    {renderActions(product)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmArchiveDialog
        open={Boolean(archiveTarget)}
        productName={archiveTarget?.name || ""}
        isPending={isArchiving}
        onConfirm={handleConfirmArchive}
        onCancel={() => setArchiveTarget(null)}
      />
    </section>
  );
}
