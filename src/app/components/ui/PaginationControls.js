import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Previous / page-number / Next pager shared by the paginated
 * Explore Products and Admin Users pages. Page numbers use a
 * windowed list with ellipses when there are many pages.
 * Renders nothing for a single page.
 */
function pageWindow(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const window = [];
  let previous = 0;
  for (const p of sorted) {
    if (previous && p - previous > 1) window.push("…");
    window.push(p);
    previous = p;
  }
  return window;
}

export default function PaginationControls({
  page,
  totalPages,
  onPageChange,
  disabled = false,
  ariaLabel = "Pagination",
}) {
  if (!totalPages || totalPages <= 1) return null;

  const buttonClass =
    "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav aria-label={ariaLabel} className="mt-8 flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
          className={cn(
            buttonClass,
            "gap-1 border border-ink/15 bg-white pr-4 pl-3 text-ink shadow-sm enabled:hover:border-ink/30"
          )}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </button>

        {pageWindow(page, totalPages).map((entry, index) =>
          entry === "…" ? (
            <span
              key={`gap-${index}`}
              aria-hidden="true"
              className="px-1 text-sm font-bold text-ink/40"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              disabled={disabled}
              onClick={() => onPageChange(entry)}
              aria-label={`Go to page ${entry}`}
              aria-current={entry === page ? "page" : undefined}
              className={cn(
                buttonClass,
                entry === page
                  ? "bg-ink text-paper shadow-sm"
                  : "border border-ink/15 bg-white text-ink/70 shadow-sm enabled:hover:border-ink/30 enabled:hover:text-ink"
              )}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
          className={cn(
            buttonClass,
            "gap-1 border border-ink/15 bg-white pr-3 pl-4 text-ink shadow-sm enabled:hover:border-ink/30"
          )}
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <p className="text-sm font-medium text-ink/55" aria-live="polite">
        Page {page} of {totalPages}
      </p>
    </nav>
  );
}
