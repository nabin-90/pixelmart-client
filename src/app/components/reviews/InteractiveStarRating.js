"use client";

import { useState } from "react";
import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Great", "Excellent"];

/**
 * Interactive 1–5 star selector (radiogroup of buttons, so keyboard
 * focus/activation works natively). Hover previews the rating;
 * the chosen value is announced via aria-checked and the label text.
 */
export default function InteractiveStarRating({
  value = 0,
  onChange,
  disabled = false,
  id,
}) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value || 0;

  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Your rating"
        className="flex items-center gap-1"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const selected = star <= active;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`Rate ${star} out of 5${RATING_LABELS[star] ? ` — ${RATING_LABELS[star]}` : ""}`}
              disabled={disabled}
              onClick={() => onChange(star)}
              onMouseEnter={() => setHovered(star)}
              onFocus={() => setHovered(star)}
              onBlur={() => setHovered(0)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                selected ? "text-amber-400" : "text-ink/25"
              )}
            >
              <Star
                aria-hidden="true"
                className={cn(
                  "h-7 w-7",
                  selected ? "fill-amber-400" : "fill-ink/10"
                )}
              />
            </button>
          );
        })}
        <span aria-hidden="true" className="ml-2 text-sm font-semibold text-ink/60">
          {active ? RATING_LABELS[active] : ""}
        </span>
      </div>
      {id && (
        <span id={id} className="sr-only" role="status">
          {value ? `Selected ${value} out of 5 stars` : "No rating selected"}
        </span>
      )}
    </div>
  );
}
