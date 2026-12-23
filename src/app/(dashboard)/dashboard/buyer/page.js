"use client";

import Link from "next/link";
import {
  ClipboardList,
  Compass,
  Download,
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
import {
  StatCard,
  StatsErrorState,
  StatsSkeleton,
} from "@/app/components/dashboard/StatCard";
import { useDashboardStats } from "@/app/components/dashboard/useDashboardStats";
import { useSession } from "@/lib/auth-client";
import { formatDate, formatPrice } from "@/lib/format";

function firstName(user) {
  const name = (user?.name || "").trim();
  return name ? name.split(/\s+/)[0] : null;
}

function StatCardGrid({ stats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        icon={ShoppingBag}
        label="Total purchases"
        value={stats.totalPurchases}
        sub="Paid orders"
      />
      <StatCard
        icon={Receipt}
        label="Total spent"
        value={formatPrice(stats.totalSpent)}
        sub="Verified paid orders"
      />
      <StatCard
        icon={Download}
        label="Downloadable products"
        value={stats.downloadableProducts}
        sub="Paid products with files"
      />
      <StatCard
        icon={Star}
        label="My reviews"
        value={stats.totalReviews}
        sub="Active reviews written"
      />
    </div>
  );
}

export default function BuyerOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const name = firstName(user);
  const { data: stats, error, isLoading, retry } = useDashboardStats("/stats/buyer");

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Buyer dashboard"
        title={name ? `Welcome back, ${name}` : "Welcome to your dashboard"}
        description="Your buyer home on PixelMart — purchases, downloads and reviews, straight from your paid orders."
      />

      <div className="mt-8">
        {error ? (
          <StatsErrorState
            status={error.status}
            message={error.message}
            onRetry={retry}
            role={user?.role}
          />
        ) : isLoading || !stats ? (
          <StatsSkeleton cards={4} />
        ) : (
          <StatCardGrid stats={stats} />
        )}
      </div>

      {!error && stats && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <InfoPanel icon={ShoppingBag} title="Recent purchases">
            {stats.recentPurchases.length === 0 ? (
              <p>
                <strong>No purchases yet.</strong> When you buy a product,
                it will appear here with its order summary.{" "}
                <Link
                  href="/products"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Browse the marketplace
                </Link>
                .
              </p>
            ) : (
              <ul className="space-y-3">
                {stats.recentPurchases.map((purchase) => (
                  <li
                    key={purchase.orderId}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl bg-sand/60 px-4 py-3"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">
                        {(purchase.items || []).map((i) => i.name).join(" · ") ||
                          "Purchase"}
                      </span>
                      <span className="block text-xs text-ink/55">
                        {formatDate(purchase.date)}
                      </span>
                    </span>
                    <span className="font-bold text-ink">
                      {formatPrice(purchase.totalAmount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p>
              <Link
                href="/dashboard/buyer/orders"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                View all orders
              </Link>
            </p>
          </InfoPanel>

          <InfoPanel icon={Download} title="Recent downloads">
            {stats.recentDownloads.length === 0 ? (
              <p>
                <strong>No downloads yet.</strong> Files you download from
                paid orders will appear here, most recent first.
              </p>
            ) : (
              <ul className="space-y-3">
                {stats.recentDownloads.map((download, index) => (
                  <li
                    key={`${download.orderId}-${download.productId}-${index}`}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl bg-sand/60 px-4 py-3"
                  >
                    <span className="min-w-0 truncate font-semibold text-ink">
                      {download.name || "Product"}
                    </span>
                    <span className="text-sm text-ink/55">
                      {formatDate(download.downloadedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p>
              <Link
                href="/dashboard/buyer/reviews"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Manage your reviews ({stats.totalReviews})
              </Link>
            </p>
          </InfoPanel>
        </div>
      )}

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
