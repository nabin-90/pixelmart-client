"use client";

import { Button } from "@/app/components/ui/button";
import { formatFileSize } from "@/lib/format";

/**
 * Progress display for chunked digital-file uploads. Percent is
 * server-confirmed bytes only and reaches 100 solely after the
 * server finalizes the upload (phase "complete").
 */
export default function ChunkedUploadProgress({ progress, onAbort }) {
  if (!progress) return null;

  const { percent, uploadedBytes, totalBytes, phase } = progress;
  const isInterrupted = phase === "interrupted";
  const label =
    phase === "complete"
      ? "Upload complete"
      : phase === "finalizing"
        ? "Finalizing upload…"
        : isInterrupted
          ? `Upload interrupted at ${percent}%`
          : "Uploading…";

  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold text-ink" aria-live="polite">
          {label} {percent}%
        </span>
        <span className="text-ink/55">
          {formatFileSize(uploadedBytes)} of {formatFileSize(totalBytes)}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="File upload progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-ink/10"
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      {isInterrupted && (
        <p className="mt-2 text-sm leading-relaxed text-ink/65">
          Your uploaded chunks are saved. Resume to continue from where the
          upload stopped.
        </p>
      )}
      {phase !== "complete" && onAbort && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onAbort}
          className="mt-2 h-9 rounded-full px-4 text-sm font-semibold text-red-700 hover:bg-red-50 hover:text-red-700"
        >
          Cancel upload
        </Button>
      )}
    </div>
  );
}
