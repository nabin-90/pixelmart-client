import { CircleAlert } from "lucide-react";

import { Input } from "@/app/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * Labelled form field with an inline error message.
 * All props besides label/error/optional/hint are forwarded to the
 * underlying Shadcn Input.
 */
export default function AuthField({
  id,
  label,
  error,
  optional = false,
  hint,
  className,
  ...inputProps
}) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-ink"
      >
        {label}
        {optional && (
          <span className="ml-2 text-xs font-medium text-ink/45">
            Optional
          </span>
        )}
      </label>
      <Input
        id={id}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={errorId ?? hintId}
        className={cn(
          "h-12 rounded-xl border-ink/15 bg-white px-4 shadow-none focus-visible:border-primary focus-visible:ring-primary/25",
          error && "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/25"
        )}
        {...inputProps}
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-destructive"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-xs text-ink/50">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
