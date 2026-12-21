"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { apiPost } from "@/lib/api-client";

/**
 * Product-detail purchase control. Rendered only from the verified
 * session role for UX; the server re-checks buyer authorization and
 * availability on every cart mutation and never trusts client
 * prices or ids beyond the product reference.
 */
export default function AddToCartButton({ productId, productName }) {
  const { data: session, isPending } = useSession();
  const user = session?.user ?? null;
  const [isAdding, setIsAdding] = useState(false);
  const [isInCart, setIsInCart] = useState(false);

  if (isPending) {
    return (
      <div className="mt-5" aria-busy="true">
        <span className="inline-flex h-11 items-center gap-2 rounded-full bg-ink/5 px-6 text-sm font-bold text-ink/50">
          <Loader2 className="animate-spin" aria-hidden="true" />
          Loading…
        </span>
      </div>
    );
  }

  // Sellers/admins never see buyer purchase controls.
  if (user && user.role !== "buyer") {
    return null;
  }

  if (!user) {
    const callback = encodeURIComponent(`/products/${productId}`);
    return (
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button
          asChild
          className="h-11 rounded-full px-6 font-bold shadow-sm"
        >
          <Link href={`/register?callbackURL=${callback}`}>
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            Create account to add to cart
          </Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          className="h-11 rounded-full px-5 font-semibold"
        >
          <Link href={`/login?callbackURL=${callback}`}>Log in</Link>
        </Button>
      </div>
    );
  }

  if (isInCart) {
    return (
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button
          asChild
          variant="outline"
          className="h-11 rounded-full bg-lime-pop/40 px-6 font-bold"
        >
          <Link href="/dashboard/buyer/cart">
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            In your cart — view cart
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    );
  }

  const handleAdd = async () => {
    if (isAdding) return;
    setIsAdding(true);
    try {
      await apiPost("/cart/items", { productId }, { auth: true });
      setIsInCart(true);
      toast.success(`“${productName}” added to your cart.`);
    } catch (err) {
      toast.error(err?.message || "Could not add this product to your cart.");
      // 409 = already in cart (or became unavailable); only the
      // already-in-cart wording flips the button to the cart state.
      if (err?.status === 409 && /already/i.test(err?.message || "")) {
        setIsInCart(true);
      }
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="mt-5">
      <Button
        type="button"
        onClick={handleAdd}
        disabled={isAdding}
        className="h-11 rounded-full px-6 font-bold shadow-sm"
      >
        {isAdding ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            Adding…
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            Add to Cart
          </>
        )}
      </Button>
    </div>
  );
}
