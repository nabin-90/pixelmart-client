"use client";

import Link from "next/link";
import {
  BadgeDollarSign,
  ClipboardCheck,
  Eye,
  HandCoins,
  ListChecks,
  PackagePlus,
  PencilLine,
  Star,
  TrendingUp,
  Trophy,
  UserRound,
} from "lucide-react";

import {
  InfoPanel,
  OverviewHeader,
  ShortcutCard,
} from "@/app/components/dashboard/DashboardCards";
import GroupedBarChart, {
  monthLabel,
} from "@/app/components/dashboard/GroupedBarChart";
import {
  StatCard,
  StatsErrorState,
  StatsSkeleton,
} from "@/app/components/dashboard/StatCard";
import StarsRating from "@/app/components/reviews/StarsRating";
import { useDashboardStats } from "@/app/components/dashboard/useDashboardStats";
import { useSession } from "@/lib/auth-client";
import { formatPrice } from "@/lib/format";

function firstName(user) {
  const name = (user?.name || "").trim();
  return name ? name.split(/\s+/)[0] : null;
}

const WORKFLOW_STEPS = [
  {
    Icon: PackagePlus,
    title: "Submit or edit a product",
    description:
      "Add your listing details, pricing and image URLs. Submissions and edits both go back into review.",
  },
  {
    Icon: ClipboardCheck,
    title: "Pending review",
    description:
      "New and updated products wait as pending. They are not visible in the public marketplace yet.",
  },
  {
    Icon: Eye,
    title: "Approved — or rejected with a reason",
    description:
      "An administrator approves a product for the public marketplace, or rejects it with a reason you can see and act on in My Products.",
  },
];

export default function SellerOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const name = firstName(user);
  const { data: stats, error, isLoading, retry } =
    useDashboardStats("/stats/seller");

  const monthlyHasSales =
    stats?.monthly?.some((m) => m.unitsSold > 0 || m.earnings > 0) ?? false;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Seller dashboard"
        title={name ? `Welcome back, ${name}` : "Welcome to your dashboard"}
        description="Your seller home on PixelMart — listing counts, verified sales and earnings from paid orders."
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
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={ListChecks}
                label="Total products"
                value={stats.products.total}
              />
              <StatCard
                icon={Eye}
                label="Approved"
                value={stats.products.approved}
                sub="Live in the marketplace"
              />
              <StatCard
                icon={ClipboardCheck}
                label="Pending"
                value={stats.products.pending}
                sub="Awaiting admin review"
              />
              <StatCard
                icon={PencilLine}
                label="Rejected"
                value={stats.products.rejected}
                sub="Action needed in My Products"
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <StatCard
                icon={TrendingUp}
                label="Units sold"
                value={stats.sales.unitsSold}
                sub="From paid orders"
              />
              <StatCard
                icon={BadgeDollarSign}
                label="Gross sales"
                value={formatPrice(stats.sales.grossSales)}
                sub="Snapshot prices charged"
              />
              <StatCard
                icon={HandCoins}
                label="Commission (10%)"
                value={formatPrice(stats.sales.commission)}
                sub="Platform fee on sales"
              />
              <StatCard
                icon={BadgeDollarSign}
                label="Net earnings (90%)"
                value={formatPrice(stats.sales.netEarnings)}
                sub="Your share of paid sales"
              />
              <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Star className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-bold tracking-wide text-ink/55 uppercase">
                    Average rating
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2.5">
                  <StarsRating rating={stats.averageRating} showValue />
                </div>
                <p className="mt-1 text-sm text-ink/55">
                  {stats.reviewCount}{" "}
                  {stats.reviewCount === 1 ? "active review" : "active reviews"}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              <InfoPanel icon={TrendingUp} title="Monthly sales & earnings">
                {monthlyHasSales ? (
                  <GroupedBarChart
                    data={stats.monthly.map((m) => ({
                      label: monthLabel(m.month),
                      values: [m.unitsSold, m.earnings],
                    }))}
                    series={[
                      { label: "Units sold", barClassName: "bg-primary" },
                      {
                        label: "Net earnings",
                        barClassName: "bg-lime-pop",
                        format: (v) => formatPrice(v),
                      },
                    ]}
                  />
                ) : (
                  <p>
                    <strong>No paid sales in the last 12 months yet.</strong>{" "}
                    Monthly units and net earnings from verified orders will
                    chart here.
                  </p>
                )}
              </InfoPanel>

              <InfoPanel icon={Trophy} title="Best-selling products">
                {stats.bestSelling.length === 0 ? (
                  <p>
                    <strong>No sales yet.</strong> Your best-selling products
                    will appear here once buyers purchase them.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {stats.bestSelling.map((item) => (
                      <li
                        key={item.productId}
                        className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl bg-sand/60 px-4 py-3"
                      >
                        <span className="min-w-0">
                          <Link
                            href={`/products/${item.productId}`}
                            className="block truncate font-semibold text-ink underline-offset-4 hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
                          >
                            {item.name}
                          </Link>
                          <span className="block text-xs text-ink/55">
                            {item.unitsSold}{" "}
                            {item.unitsSold === 1 ? "sale" : "sales"}
                          </span>
                        </span>
                        <span className="font-bold text-ink">
                          {formatPrice(item.grossSales)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </InfoPanel>
            </div>
          </>
        )}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ShortcutCard
          icon={ListChecks}
          title="My Products"
          description="See every submission, its review status, and any rejection reason — then edit or archive listings."
          href="/dashboard/seller/products"
        />
        <ShortcutCard
          icon={PackagePlus}
          title="Add Product"
          description="Submit a new digital product with its details, pricing and preview image URLs for review."
          href="/dashboard/seller/products/add"
        />
        <ShortcutCard
          icon={Star}
          title="Product Reviews"
          description="Read verified-buyer reviews on your products, with product and rating filters."
          href="/dashboard/seller/reviews"
        />
        <ShortcutCard
          icon={UserRound}
          title="Your Profile"
          description="Keep your display name, photo URL, phone and bio up to date for buyers and administrators."
          href="/dashboard/seller/profile"
        />
      </div>

      <div className="mt-4">
        <InfoPanel icon={ClipboardCheck} title="How product approval works">
          <div className="grid gap-5 pt-1 sm:grid-cols-3">
            {WORKFLOW_STEPS.map(({ Icon, title, description }) => (
              <div key={title}>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 font-bold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </InfoPanel>
      </div>
    </section>
  );
}
