"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Info, RotateCcw, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import ProductForm from "@/app/components/products/ProductForm";
import { Button } from "@/app/components/ui/button";
import { apiGet, apiPost } from "@/lib/api-client";

export default function AddProductPage() {
  const router = useRouter();
  const [categoriesState, setCategoriesState] = useState({
    status: "loading",
    categories: [],
    error: "",
  });
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/categories", { signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setCategoriesState({
            status: "ready",
            categories: Array.isArray(data) ? data : [],
            error: "",
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setCategoriesState({
            status: "error",
            categories: [],
            error: err?.message || "Could not load categories.",
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [retryNonce]);

  const retryCategories = () => {
    setCategoriesState((prev) => ({ ...prev, status: "loading", error: "" }));
    setRetryNonce((n) => n + 1);
  };

  const handleCreate = async (payload) => {
    await apiPost("/seller/products", payload, { auth: true });
    toast.success("Product submitted for review.");
    router.push("/dashboard/seller/products");
    router.refresh();
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">Add Product</h1>
        <p className="mt-1.5 text-[15px] text-ink/60">
          New products are reviewed before they appear in the marketplace.
        </p>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-ink/10 bg-sand/60 p-4 text-sm leading-relaxed text-ink/70">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p>
            <strong className="font-bold text-ink">File upload is not available yet.</strong>{" "}
            Add your thumbnail and preview image URLs plus file details now — secure
            private file upload will be integrated after the private-storage
            learning phase.
          </p>
        </div>

        {categoriesState.status === "loading" ? (
          <div
            aria-busy="true"
            aria-label="Loading categories"
            className="mt-8 animate-pulse rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="h-5 w-40 rounded-md bg-ink/10" />
            <div className="mt-5 h-12 rounded-xl bg-ink/10" />
            <div className="mt-5 h-12 rounded-xl bg-ink/10" />
            <div className="mt-5 h-12 w-52 rounded-full bg-ink/10" />
            <span className="sr-only">Loading categories…</span>
          </div>
        ) : categoriesState.status === "error" ? (
          <div
            role="alert"
            className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
          >
            <TriangleAlert className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span className="flex-1">
              Categories failed to load: {categoriesState.error}
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={retryCategories}
              className="h-9 rounded-full px-4 text-xs font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : categoriesState.categories.length === 0 ? (
          <div
            role="alert"
            className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm font-medium text-ink/65 shadow-sm"
          >
            <TriangleAlert className="h-4.5 w-4.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="flex-1">
              No categories are available yet, so products cannot be submitted.
              Please try again later.
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={retryCategories}
              className="h-9 rounded-full px-4 text-xs font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-7">
            <ProductForm
              categories={categoriesState.categories}
              submitLabel="Submit for Review"
              submittingLabel="Submitting…"
              onSubmit={handleCreate}
            />
          </div>
        )}
      </div>
    </section>
  );
}
