import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

import EmptyState from "@/app/components/products/EmptyState";
import { Button } from "@/app/components/ui/button";
import { getRoleDashboardPath } from "@/lib/auth-redirect";

/**
 * Shared dashboard-statistics presentation pieces: a single stat
 * tile plus the loading/error states used by all three role
 * overviews. Values always come from the stats APIs — nothing is
 * hardcoded here.
 */

export function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
        <span className="text-sm font-bold tracking-wide text-ink/55 uppercase">
          {label}
        </span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink">
        {value}
      </p>
      {sub && <p className="mt-1 text-sm text-ink/55">{sub}</p>}
    </div>
  );
}

export function StatsSkeleton({ cards = 4 }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading statistics"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: cards }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-ink/10 bg-white p-5"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-ink/10" />
            <div className="h-4 w-24 rounded bg-ink/10" />
          </div>
          <div className="mt-4 h-8 w-20 rounded bg-ink/10" />
          <div className="mt-2 h-3.5 w-28 rounded bg-ink/10" />
        </div>
      ))}
    </div>
  );
}

export function StatsErrorState({ status, message, onRetry, role }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white">
      <EmptyState
        icon={TriangleAlert}
        title="Couldn't load statistics"
        description={message}
      >
        {status === 401 ? (
          <>
            <Button asChild className="h-11 rounded-full px-6 font-bold">
              <Link href="/login">Log in again</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onRetry}
              className="h-11 rounded-full px-6 font-semibold"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
          </>
        ) : status === 403 ? (
          <Button asChild className="h-11 rounded-full px-6 font-bold">
            <Link href={getRoleDashboardPath(role)}>Go to my dashboard</Link>
          </Button>
        ) : (
          <Button
            type="button"
            onClick={onRetry}
            className="h-11 rounded-full px-6 font-bold"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        )}
      </EmptyState>
    </div>
  );
}
