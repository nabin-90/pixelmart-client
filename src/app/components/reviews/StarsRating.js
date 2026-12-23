import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Read-only star display. Shared by product detail, product cards
 * surfaces, review lists and the homepage reviews section.
 * `rating` may be a decimal average (e.g. 4.3) or an integer review
 * rating; a star is filled when the rating reaches it (with the
 * same quarter-star tolerance the product detail page used before).
 */
export default function StarsRating({ rating, showValue = false, className }) {
  const value = Number(rating) || 0;

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className="flex"
        role="img"
        aria-label={`Rated ${value.toFixed(1)} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            aria-hidden="true"
            className={cn(
              "h-4 w-4",
              value >= star - 0.25
                ? "fill-amber-400 text-amber-400"
                : "fill-ink/10 text-ink/20"
            )}
          />
        ))}
      </span>
      {showValue && (
        <span className="text-sm font-bold text-ink">{value.toFixed(1)}</span>
      )}
    </span>
  );
}
