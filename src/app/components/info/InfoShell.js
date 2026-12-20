import { TriangleAlert } from "lucide-react";

/**
 * Shared layout for public informational pages (About, Contact,
 * Privacy, Terms). Server-safe presentational components only —
 * the palette and typography follow the existing design system.
 */
export function InfoShell({ eyebrow, title, accent, description, children }) {
  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header>
        <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-ink/70 uppercase shadow-sm">
          <span className="h-2 w-2 rounded-full bg-lime-pop ring-1 ring-ink/15" />
          {eyebrow}
        </span>
        <h1 className="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance text-ink sm:text-5xl">
          {title}{" "}
          {accent && (
            <span className="font-display font-normal text-primary italic">
              {accent}
            </span>
          )}
        </h1>
        {description && (
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-ink/65">
            {description}
          </p>
        )}
      </header>
      <div className="mt-10 space-y-10">{children}</div>
    </article>
  );
}

export function InfoSection({ id, title, children }) {
  return (
    <section aria-labelledby={id ? `${id}-title` : undefined}>
      <h2
        id={id ? `${id}-title` : undefined}
        className="text-2xl font-extrabold tracking-tight text-ink"
      >
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-[15.5px] leading-relaxed text-ink/70 [&_a]:font-semibold [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline [&_strong]:font-bold [&_strong]:text-ink">
        {children}
      </div>
    </section>
  );
}

export function InfoList({ items }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-primary">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/**
 * Visible notice used on legal documents: states the revision month
 * and that the content must be reviewed before production use.
 */
export function LegalReviewNotice({ revisedMonth = "December 2026" }) {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-2xl border border-amber-600/25 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 sm:p-5"
    >
      <TriangleAlert
        className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
        aria-hidden="true"
      />
      <p>
        <strong className="font-bold">Initial revision: {revisedMonth}.</strong>{" "}
        This document describes how PixelMart currently works and{" "}
        <strong className="font-bold">
          requires legal review before production deployment
        </strong>
        . It is not legal advice.
      </p>
    </div>
  );
}
