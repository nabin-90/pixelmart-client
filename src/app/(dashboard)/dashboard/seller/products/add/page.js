"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Info, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import ProductForm from "@/app/components/products/ProductForm";
import { Button } from "@/app/components/ui/button";
import { apiGet, apiPost } from "@/lib/api-client";

export default function AddProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [categoriesError, setCategoriesError] = useState("");
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/categories", { signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setCategories(Array.isArray(data) ? data : []);
          setCategoriesError("");
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setCategoriesError(err?.message || "Could not load categories.");
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [retryNonce]);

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

        {categoriesError && (
          <div
            role="alert"
            className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
          >
            <TriangleAlert className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>Categories failed to load: {categoriesError}</span>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRetryNonce((n) => n + 1)}
              className="h-9 rounded-full px-4 text-xs font-bold"
            >
              Retry
            </Button>
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-7">
          <ProductForm
            categories={categories}
            submitLabel="Submit for Review"
            submittingLabel="Submitting…"
            onSubmit={handleCreate}
          />
        </div>
      </div>
    </section>
  );
}
