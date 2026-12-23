"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Compass,
  Info,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Star,
  UserRound,
} from "lucide-react";

import {
  InfoPanel,
  OverviewHeader,
  ShortcutCard,
} from "@/app/components/dashboard/DashboardCards";
import StarsRating from "@/app/components/reviews/StarsRating";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { apiGet } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

function firstName(user) {
  const name = (user?.name || "").trim();
  return name ? name.split(/\s+/)[0] : null;
}

function ReviewsPanelContent({ nonce, retry }) {
  const [result, setResult] = useState({ key: null, reviews: null, error: "" });
  const requestKey = `buyer-overview-reviews#${nonce}`;
  const isCurrent = result.key === requestKey;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/reviews/me", { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            reviews: Array.isArray(data) ? data : [],
            error: "",
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            reviews: null,
            error: err?.message || "Could not load your reviews.",
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey]);

  if (!isCurrent) {
    return (
      <div aria-busy="true" aria-label="Loading your reviews" className="animate-pulse space-y-2.5">
        <div className="h-4 w-2/3 rounded bg-ink/10" />
        <div className="h-3.5 w-full rounded bg-ink/10" />
        <div className="h-3.5 w-1/2 rounded bg-ink/10" />
      </div>
    );
  }

  if (result.error) {
    return (
      <>
        <p>
          <strong>Couldn&apos;t load your reviews.</strong> {result.error}
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={retry}
          className="h-9 rounded-full px-4 font-bold"
        >
          Try again
        </Button>
      </>
    );
  }

  const reviews = result.reviews || [];
  if (reviews.length === 0) {
    return (
      <p>
        <strong>No reviews yet.</strong> After purchasing a product, you can
        review it from its product page — reviews are tied to your paid
        orders. Everything you write will appear in{" "}
        <Link
          href="/dashboard/buyer/reviews"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          My Reviews
        </Link>
        .
      </p>
    );
  }

  const latest = reviews[0];
  return (
    <>
      <p>
        <strong>
          You have written {reviews.length}{" "}
          {reviews.length === 1 ? "review" : "reviews"}.
        </strong>{" "}
        Your latest review:
      </p>
      <div className="rounded-xl bg-sand/60 p-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <StarsRating rating={latest.rating} />
          <span className="text-sm font-semibold text-ink">
            {latest.product?.name || "Product"}
          </span>
          <span className="text-xs text-ink/50">
            {formatDate(latest.createdAt)}
          </span>
        </div>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/75">
          {latest.comment}
        </p>
      </div>
      <p>
        <Link
          href="/dashboard/buyer/reviews"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Manage your reviews
        </Link>
      </p>
    </>
  );
}

export default function BuyerOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const name = firstName(user);
  const [reviewsNonce, setReviewsNonce] = useState(0);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Buyer dashboard"
        title={name ? `Welcome back, ${name}` : "Welcome to your dashboard"}
        description="Your buyer home on PixelMart — jump back into the marketplace or manage your account details."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <ShortcutCard
          icon={Compass}
          title="Explore Products"
          description="Browse approved templates, UI kits, code, graphics and ebooks from independent creators."
          href="/products"
        />
        <ShortcutCard
          icon={ShoppingCart}
          title="Your Cart"
          description="Review the products you have saved, with live prices and availability from the server."
          href="/dashboard/buyer/cart"
        />
        <ShortcutCard
          icon={Receipt}
          title="Your Orders"
          description="See orders you have placed, with itemized snapshot prices and payment status."
          href="/dashboard/buyer/orders"
        />
        <ShortcutCard
          icon={Star}
          title="My Reviews"
          description="See and manage the reviews you have written for products you purchased."
          href="/dashboard/buyer/reviews"
        />
        <ShortcutCard
          icon={ClipboardList}
          title="Become a Seller"
          description="Submit a seller application for admin review. Approval promotes your account so you can start publishing products."
          href="/dashboard/buyer/seller-application"
        />
        <ShortcutCard
          icon={UserRound}
          title="Your Profile"
          description="Review your account details and keep your name, photo URL, phone and bio up to date."
          href="/dashboard/buyer/profile"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <InfoPanel icon={ShoppingBag} title="Purchases">
          <p>
            <strong>
              Add products to your cart and place orders from there.
            </strong>{" "}
            Orders you place appear in{" "}
            <Link
              href="/dashboard/buyer/orders"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Your Orders
            </Link>{" "}
            with snapshot prices. Payment isn&apos;t available yet, so orders
            stay awaiting payment and nothing is delivered today.
          </p>
          <p>
            You can also browse approved listings and preview imagery in the{" "}
            <Link
              href="/products"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              marketplace
            </Link>
            .
          </p>
        </InfoPanel>

        <InfoPanel icon={Star} title="Reviews">
          <ReviewsPanelContent
            nonce={reviewsNonce}
            retry={() => setReviewsNonce((n) => n + 1)}
          />
        </InfoPanel>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-ink/10 bg-sand/60 p-5 text-sm leading-relaxed text-ink/70">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p>
          Signed in as{" "}
          <strong className="font-bold text-ink">
            {user?.name || user?.email}
          </strong>{" "}
          ({user?.email}) with a buyer role. Appearance in the marketplace
          starts with browsing — create your profile details whenever
          you&apos;re ready.
        </p>
      </div>
    </section>
  );
}
