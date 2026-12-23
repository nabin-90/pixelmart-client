"use client";

import {
  BadgeDollarSign,
  HandCoins,
  History,
  TrendingUp,
} from "lucide-react";

import {
  InfoPanel,
  OverviewHeader,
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

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function fullMonthLabel(monthKey) {
  const monthNumber = Number(String(monthKey).slice(5, 7));
  const year = String(monthKey).slice(0, 4);
  const name = MONTH_NAMES[monthNumber - 1];
  return name ? `${name} ${year}` : monthKey;
}

export default function SellerEarningsPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const { data: earnings, error, isLoading, retry } =
    useDashboardStats("/seller/earnings");

  const history = earnings?.earningsHistory || [];
  const hasEarnings = history.some((m) => m.netEarnings > 0 || m.unitsSold > 0);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Seller dashboard"
        title="Earnings"
        description="Gross sales, the 10% platform commission and your 90% estimated net earnings — calculated server-side from verified paid order snapshots. Payouts are not automated yet."
      />

      <div className="mt-8">
        {error ? (
          <StatsErrorState
            status={error.status}
            message={error.message}
            onRetry={retry}
            role={user?.role}
          />
        ) : isLoading || !earnings ? (
          <StatsSkeleton cards={4} />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={BadgeDollarSign}
                label="Total gross sales"
                value={formatPrice(earnings.totalGrossSales)}
                sub="Charged snapshot prices"
              />
              <StatCard
                icon={HandCoins}
                label="Platform commission (10%)"
                value={formatPrice(earnings.totalCommission)}
                sub="Deducted per sale"
              />
              <StatCard
                icon={BadgeDollarSign}
                label="Net earnings (90%)"
                value={formatPrice(earnings.totalNetEarnings)}
                sub="Your estimated share"
              />
              <StatCard
                icon={TrendingUp}
                label="Units sold"
                value={earnings.totalUnitsSold}
                sub="From paid orders"
              />
            </div>

            <div className="mt-4">
              <InfoPanel icon={History} title="Earnings history (latest 12 months)">
                {hasEarnings ? (
                  <>
                    <GroupedBarChart
                      data={history.map((m) => ({
                        label: monthLabel(m.month),
                        values: [m.netEarnings],
                      }))}
                      series={[
                        {
                          label: "Net earnings",
                          barClassName: "bg-lime-pop",
                          format: (v) => formatPrice(v),
                        },
                      ]}
                    />
                    <div className="mt-6 overflow-x-auto">
                      <table className="w-full min-w-150 text-left text-sm">
                        <thead>
                          <tr className="border-b border-ink/10 text-xs font-bold tracking-wide text-ink/55 uppercase">
                            <th scope="col" className="py-2.5 pr-4">Month</th>
                            <th scope="col" className="py-2.5 pr-4">Units</th>
                            <th scope="col" className="py-2.5 pr-4">Gross</th>
                            <th scope="col" className="py-2.5 pr-4">Commission</th>
                            <th scope="col" className="py-2.5">Net earnings</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...history].reverse().map((row) => (
                            <tr
                              key={row.month}
                              className="border-b border-ink/8 last:border-0"
                            >
                              <td className="py-2.5 pr-4 font-semibold whitespace-nowrap text-ink">
                                {fullMonthLabel(row.month)}
                              </td>
                              <td className="py-2.5 pr-4 text-ink/70">
                                {row.unitsSold}
                              </td>
                              <td className="py-2.5 pr-4 whitespace-nowrap text-ink">
                                {formatPrice(row.grossSales)}
                              </td>
                              <td className="py-2.5 pr-4 whitespace-nowrap text-ink/60">
                                {formatPrice(row.commission)}
                              </td>
                              <td className="py-2.5 font-bold whitespace-nowrap text-ink">
                                {formatPrice(row.netEarnings)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <p>
                    <strong>No earnings yet.</strong> Once buyers purchase
                    your products and payment is verified, gross sales,
                    commission and net earnings will appear here by month.
                  </p>
                )}
              </InfoPanel>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
