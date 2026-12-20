import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Shared dashboard overview cards. Presentational only — pages pass
 * real, already-implemented destinations and copy, never invented
 * aggregates, counts or charts.
 */

export function ShortcutCard({ icon: Icon, title, description, href }) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_18px_36px_-18px_rgba(91,92,226,0.45)] focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
    >
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="mt-4 text-lg font-bold tracking-tight text-ink">
        {title}
      </span>
      <span className="mt-1.5 flex-1 text-sm leading-relaxed text-ink/60">
        {description}
      </span>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary">
        Open
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

export function InfoPanel({ icon: Icon, title, children }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sand text-ink/60">
            <Icon className="h-5.5 w-5.5" aria-hidden="true" />
          </span>
        )}
        <h2 className="text-lg font-extrabold tracking-tight text-ink">
          {title}
        </h2>
      </div>
      <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink/65 [&_strong]:font-bold [&_strong]:text-ink">
        {children}
      </div>
    </section>
  );
}

export function OverviewHeader({ eyebrow, title, description }) {
  return (
    <div>
      <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-ink/70 uppercase shadow-sm">
        <span className="h-2 w-2 rounded-full bg-lime-pop ring-1 ring-ink/15" />
        {eyebrow}
      </span>
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-pretty text-ink/60 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
