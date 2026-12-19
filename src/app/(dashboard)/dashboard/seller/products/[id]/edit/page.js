"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Info, RotateCcw, SearchX, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import EmptyState from "@/app/components/products/EmptyState";
import ProductForm from "@/app/components/products/ProductForm";
import ProductStatusBadge from "@/app/components/products/ProductStatusBadge";
import { Button } from "@/app/components/ui/button";
import { apiGet, apiPatch } from "@/lib/api-client";

function toFormValues(product) {
  return {
    name: product.name || "",
    shortDescription: product.shortDescription || "",
    description: product.description || "",
    categoryId: String(product.categoryId || ""),
    thumbnail: product.thumbnail || "",
    previewImages: (product.previewImages || []).join("\n"),
    regularPrice: product.regularPrice ?? "",
    discountPrice: product.discountPrice ?? "",
    tags: (product.tags || []).join(", "),
    software: product.software || "",
    fileType: product.fileType || "",
    fileSize: product.fileSize ?? "",
  };
}

export default function EditProductPage() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";
  const router = useRouter();

  const [retryNonce, setRetryNonce] = useState(0);
  const [result, setResult] = useState({ key: null, product: null, categories: [], error: null });
  const requestKey = `${id}#${retryNonce}`;
  const isCurrent = result.key === requestKey;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    Promise.all([
      apiGet(`/seller/products/${encodeURIComponent(id)}`, { auth: true, signal: controller.signal }),
      apiGet("/categories", { signal: controller.signal }),
    ])
      .then(([product, categories]) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            product,
            categories: Array.isArray(categories) ? categories : [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            product: null,
            categories: [],
            error: { status: err?.status ?? 0, message: err?.message || "Could not load this product." },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [id, requestKey]);

  const handleUpdate = async (payload) => {
    await apiPatch(`/seller/products/${encodeURIComponent(id)}`, payload, { auth: true });
    toast.success("Product updated. It is pending review again.");
    router.push("/dashboard/seller/products");
    router.refresh();
  };

  if (!isCurrent) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-busy="true">
        <div className="max-w-3xl animate-pulse space-y-4">
          <div className="h-9 w-56 rounded-lg bg-ink/10" />
          <div className="h-24 rounded-2xl bg-ink/10" />
          <div className="h-12 rounded-xl bg-ink/10" />
          <div className="h-12 rounded-xl bg-ink/10" />
          <div className="h-32 rounded-xl bg-ink/10" />
          <div className="h-12 w-52 rounded-full bg-ink/10" />
        </div>
      </section>
    );
  }

  if (result.error) {
    const isNotFound = result.error.status === 404 || result.error.status === 400;
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-ink/10 bg-white">
          {isNotFound ? (
            <EmptyState
              icon={SearchX}
              title="Product not found"
              description="This product doesn't exist or isn't one of yours."
            >
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/dashboard/seller/products">Back to my products</Link>
              </Button>
            </EmptyState>
          ) : (
            <EmptyState
              icon={TriangleAlert}
              title="Couldn't load this product"
              description={result.error.message}
            >
              <Button type="button" onClick={() => setRetryNonce((n) => n + 1)} className="h-11 rounded-full px-6 font-bold">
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

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <Link
          href="/dashboard/seller/products"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-brand-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to my products
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">Edit Product</h1>
          <ProductStatusBadge status={product.status} />
        </div>
        <p className="mt-1.5 text-[15px] text-ink/60">{product.name}</p>

        {product.rejectionReason && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-red-600/25 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            <strong className="font-bold">Rejected:</strong> {product.rejectionReason}
          </div>
        )}

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-ink/10 bg-sand/60 p-4 text-sm leading-relaxed text-ink/70">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p>
            Saving changes returns this product to{" "}
            <strong className="font-bold text-ink">Pending</strong> review. File
            uploads are not available yet — file upload will be integrated
            after the private-storage learning phase.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-7">
          <ProductForm
            key={product.id}
            categories={result.categories}
            initialValues={toFormValues(product)}
            submitLabel="Save Changes"
            submittingLabel="Saving…"
            onSubmit={handleUpdate}
          />
        </div>
      </div>
    </section>
  );
}
