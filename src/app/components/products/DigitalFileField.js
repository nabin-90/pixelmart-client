"use client";

import { useState } from "react";
import { CircleAlert, FileUp } from "lucide-react";

import {
  DIGITAL_FILE_ACCEPT,
  getDigitalFileError,
} from "@/lib/digital-file-validation.mjs";
import { formatFileSize } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Native digital-file picker with client-side allowlist validation
 * (the server re-validates extension, MIME, signature, and size).
 * Invalid selections report an error and clear the parent's file,
 * so a submit can never proceed with an invalid selection held in
 * state. Shows the selected filename, type, and size.
 */
export default function DigitalFileField({
  id = "digital-file",
  file,
  onFileChange,
  disabled = false,
  hint = "ZIP, EPUB, PDF, PNG, JPG, GIF, WEBP, TXT or MP4 — up to 100 MB. Stored privately; buyers download it only after payment.",
}) {
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const selected = event.target.files?.[0] ?? null;
    const validationError = selected ? getDigitalFileError(selected) : "";
    setError(validationError);
    onFileChange(validationError ? null : selected);
    if (validationError) {
      event.target.value = "";
    }
  };

  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-ink"
      >
        Digital file <span className="text-red-600" aria-hidden="true">*</span>
      </label>
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl border border-dashed border-ink/25 bg-sand/40 px-4 py-3.5",
          error && "border-destructive/50 bg-destructive/5"
        )}
      >
        <FileUp className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <input
          id={id}
          type="file"
          accept={DIGITAL_FILE_ACCEPT}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={errorId ?? hintId}
          onChange={handleChange}
          className="w-full min-w-0 flex-1 text-sm text-ink/70 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-bold file:text-paper hover:file:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
      {file && !error && (
        <p className="mt-2 truncate text-sm text-ink/70" title={file.name}>
          <span className="font-semibold text-ink">{file.name}</span>
          <span className="text-ink/50">
            {" "}
            · {file.type || "unknown type"} · {formatFileSize(file.size)}
          </span>
        </p>
      )}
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
