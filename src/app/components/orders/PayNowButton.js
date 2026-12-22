"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";
import { apiPost } from "@/lib/api-client";
import { cn } from "@/lib/utils";

/**
 * Starts (or reuses) the server-created Stripe Checkout Session for
 * one of the buyer's own pending_payment orders and redirects to
 * the Stripe-hosted page. The client never sees Stripe keys or
 * prices: the server builds the session from the order snapshot.
 * A paid order short-circuits server-side with no URL.
 */
export default function PayNowButton({
  orderId,
  label = "Pay now",
  className = "",
}) {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);

  const handlePay = async () => {
    if (isStarting) return;
    setIsStarting(true);
    try {
      const result = await apiPost(
        `/orders/${orderId}/checkout-session`,
        {},
        { auth: true }
      );
      const url = result?.url;
      if (!url) {
        // Already paid (or otherwise not payable right now).
        toast.success("This order is already paid.");
        router.refresh();
        setIsStarting(false);
        return;
      }
      let parsed;
      try {
        parsed = new URL(url);
      } catch {
        parsed = null;
      }
      if (!parsed || parsed.hostname !== "checkout.stripe.com") {
        toast.error("Could not start checkout. Please try again.");
        setIsStarting(false);
        return;
      }
      // Redirect away; keep the button disabled while leaving.
      window.location.href = parsed.toString();
    } catch (err) {
      const message =
        err?.message || "Could not start checkout. Please try again.";
      toast.error(message);
      setIsStarting(false);
      if (err?.status === 401) {
        router.push(
          `/login?callbackURL=${encodeURIComponent("/dashboard/buyer/orders")}`
        );
      }
    }
  };

  return (
    <Button
      type="button"
      onClick={handlePay}
      disabled={isStarting}
      aria-busy={isStarting}
      className={cn(
        "h-11 rounded-full px-6 font-bold shadow-sm",
        className
      )}
    >
      {isStarting ? (
        <>
          <Loader2 className="animate-spin" aria-hidden="true" />
          Starting checkout…
        </>
      ) : (
        <>
          <Lock className="h-4 w-4" aria-hidden="true" />
          {label}
        </>
      )}
    </Button>
  );
}
