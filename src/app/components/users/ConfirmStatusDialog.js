"use client";

import { useEffect } from "react";
import { Ban, Loader2, Undo2 } from "lucide-react";

import { Button } from "@/app/components/ui/button";

/**
 * Confirmation for block/unblock actions, following the same
 * alertdialog pattern as ConfirmArchiveDialog.
 */
export default function ConfirmStatusDialog({
  open,
  userName,
  action, // "block" | "unblock"
  isPending = false,
  onConfirm,
  onCancel,
}) {
  const isBlock = action === "block";
  const Icon = isBlock ? Ban : Undo2;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !isPending) onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, isPending, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isPending) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-status-title"
        aria-describedby="confirm-status-description"
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <span
          className={
            isBlock
              ? "flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700"
              : "flex h-12 w-12 items-center justify-center rounded-full bg-lime-pop/50 text-ink"
          }
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2
          id="confirm-status-title"
          className="mt-4 text-xl font-extrabold tracking-tight text-ink"
        >
          {isBlock ? "Block this user?" : "Unblock this user?"}
        </h2>
        <p
          id="confirm-status-description"
          className="mt-2 text-[15px] leading-relaxed text-ink/65"
        >
          <strong className="font-bold text-ink">{userName}</strong>{" "}
          {isBlock
            ? "will immediately lose access to protected features and their dashboard. They can still sign out, and you can unblock them later."
            : "will regain access to protected features and their dashboard right away."}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
            autoFocus
            className="h-11 rounded-full px-6 font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className={
              isBlock
                ? "h-11 rounded-full bg-destructive px-6 font-semibold text-white shadow-sm hover:bg-destructive/90"
                : "h-11 rounded-full px-6 font-semibold shadow-sm"
            }
          >
            {isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                {isBlock ? "Blocking…" : "Unblocking…"}
              </>
            ) : isBlock ? (
              "Block User"
            ) : (
              "Unblock User"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
