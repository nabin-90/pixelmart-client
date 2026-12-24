"use client";

import { useEffect } from "react";
import { Archive, Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { Button } from "@/app/components/ui/button";

export default function ConfirmArchiveDialog({
  open,
  productName,
  isPending = false,
  onConfirm,
  onCancel,
}) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !isPending) onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, isPending, onCancel]);

  if (!open) return null;

  const panelMotion = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, scale: 0.97, y: 8 },
        animate: { opacity: 1, scale: 1, y: 0 },
        transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isPending) onCancel();
      }}
    >
      <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-archive-title"
        aria-describedby="confirm-archive-description"
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
        {...panelMotion}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
          <Archive className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2
          id="confirm-archive-title"
          className="mt-4 text-xl font-extrabold tracking-tight text-ink"
        >
          Archive this product?
        </h2>
        <p id="confirm-archive-description" className="mt-2 text-[15px] leading-relaxed text-ink/65">
          <strong className="font-bold text-ink">{productName}</strong> will
          be removed from public listings. You can update and resubmit it
          later if needed.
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
            className="h-11 rounded-full bg-destructive px-6 font-semibold text-white shadow-sm hover:bg-destructive/90"
          >
            {isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Archiving…
              </>
            ) : (
              "Archive Product"
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
