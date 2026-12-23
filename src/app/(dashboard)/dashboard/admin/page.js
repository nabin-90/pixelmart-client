"use client";

import {
  ClipboardList,
  Layers,
  Package,
  Receipt,
  ShieldCheck,
  Star,
  TrendingUp,
  UserRound,
  Users,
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
import { useDashboardStats } from "@/app/components/dashboard/useDashboardStats";
import { useSession } from "@/lib/auth-client";
import { formatPrice } from "@/lib/format";

function firstName(user) {
  const name = (user?.name || "").trim();
  return name ? name.split(/\s+/)[0] : null;
}

function CategoryDistribution({ distribution }) {
  const max = distribution.reduce((m, c) => Math.max(m, c.products), 0);
  if (distribution.length === 0 || max === 0) {
    return (
      <p>
        <strong>No products yet.</strong> Category distribution will appear
        here once sellers submit products.
      </p>
    );
  }
  return (
    <ul className="space-y-3">
      {distribution.map((entry) => (
        <li key={entry.category}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate font-semibold text-ink">
              {entry.category}
            </span>
            <span className="shrink-0 text-sm font-bold text-ink">
              {entry.products}
            </span>
          </div>
          <div
            className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink/8"
            role="img"
            aria-label={`${entry.category}: ${entry.products} products`}
          >
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${Math.max((entry.products / max) * 100, 3)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AdminOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const name = firstName(user);
  const { data: stats, error, isLoading, retry } =
    useDashboardStats("/stats/admin");

  const monthlyHasRevenue =
    stats?.monthlySales?.some((m) => m.revenue > 0 || m.orders > 0) ?? false;
  const registrationsHasData =
    stats?.monthlyRegistrations?.some((m) => m.users > 0) ?? false;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Admin dashboard"
        title={name ? `Welcome back, ${name}` : "Welcome to your dashboard"}
        description="Your administrator home on PixelMart — live marketplace totals from users, products and verified paid orders."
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
                icon={Users}
                label="Total users"
                value={stats.users.total}
                sub={`${stats.users.sellers} sellers · ${stats.users.buyers} buyers`}
              />
              <StatCard
                icon={Package}
                label="Total products"
                value={stats.products.total}
                sub="All statuses"
              />
              <StatCard
                icon={ClipboardList}
                label="Pending approvals"
                value={stats.products.pending}
                sub="Waiting in Product Management"
              />
              <StatCard
                icon={Receipt}
                label="Total orders"
                value={stats.orders.total}
                sub="All payment states"
              />
              <StatCard
                icon={TrendingUp}
                label="Verified revenue"
                value={formatPrice(stats.verifiedRevenue)}
                sub="Paid orders only"
              />
              <StatCard
                icon={Users}
                label="Sellers"
                value={stats.users.sellers}
              />
              <StatCard
                icon={Users}
                label="Buyers"
                value={stats.users.buyers}
              />
              <StatCard
                icon={ShieldCheck}
                label="Admins"
                value={stats.users.admins}
              />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              <InfoPanel icon={TrendingUp} title="Monthly sales & revenue">
                {monthlyHasRevenue ? (
                  <GroupedBarChart
                    data={stats.monthlySales.map((m) => ({
                      label: monthLabel(m.month),
                      values: [m.orders, m.revenue],
                    }))}
                    series={[
                      { label: "Paid orders", barClassName: "bg-primary" },
                      {
                        label: "Verified revenue",
                        barClassName: "bg-lime-pop",
                        format: (v) => formatPrice(v),
                      },
                    ]}
                  />
                ) : (
                  <p>
                    <strong>No verified sales yet.</strong> Paid-order counts
                    and revenue by month will chart here.
                  </p>
                )}
              </InfoPanel>

              <InfoPanel icon={Users} title="User registrations">
                {registrationsHasData ? (
                  <GroupedBarChart
                    data={stats.monthlyRegistrations.map((m) => ({
                      label: monthLabel(m.month),
                      values: [m.users],
                    }))}
                    series={[{ label: "New users", barClassName: "bg-primary" }]}
                  />
                ) : (
                  <p>
                    <strong>No registrations yet.</strong> New-user counts by
                    month will chart here.
                  </p>
                )}
              </InfoPanel>

              <InfoPanel icon={Layers} title="Product categories">
                <CategoryDistribution distribution={stats.categoryDistribution} />
              </InfoPanel>
            </div>
          </>
        )}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <ShortcutCard
          icon={ShieldCheck}
          title="Product Management"
          description="Review pending submissions, approve listings for the public marketplace, reject with a reason, or archive."
          href="/dashboard/admin/products"
        />
        <ShortcutCard
          icon={Users}
          title="User Management"
          description="Review accounts, change buyer/seller/admin roles, and block or unblock users."
          href="/dashboard/admin/users"
        />
        <ShortcutCard
          icon={ClipboardList}
          title="Seller Applications"
          description="Review buyer applications to sell, approve accounts as sellers, or reject with a reason."
          href="/dashboard/admin/seller-applications"
        />
        <ShortcutCard
          icon={Star}
          title="Review Moderation"
          description="Inspect verified-buyer reviews and remove any that break the rules, with a recorded reason."
          href="/dashboard/admin/reviews"
        />
        <ShortcutCard
          icon={UserRound}
          title="Your Profile"
          description="Keep your administrator account details — name, photo URL, phone and bio — up to date."
          href="/dashboard/admin/profile"
        />
      </div>
    </section>
  );
}
