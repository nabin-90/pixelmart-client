"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Loader2,
  RotateCcw,
  SendHorizonal,
  Sparkles,
  Star,
  TriangleAlert,
  X,
} from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { apiPost } from "@/lib/api-client";
import {
  ASSISTANT_MESSAGE_MAX_LENGTH,
  validateAssistantMessage,
} from "@/lib/ai-assistant-validation.mjs";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

// Starter prompts only — example queries, never product data.
const SUGGESTED_PROMPTS = [
  "A modern dashboard UI kit",
  "Website template for a small business",
  "Figma icon pack",
];

function RecommendationCard({ product }) {
  const hasDiscount =
    product.discountPrice != null && product.discountPrice < product.regularPrice;
  return (
    <li>
      <Link
        href={`/products/${product.id}`}
        className="group flex gap-3 rounded-xl border border-ink/10 bg-white p-3 transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
        aria-label={`View details for ${product.name || "product"}`}
      >
        <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-sand">
          {product.thumbnail ? (
            <Image
              src={product.thumbnail}
              alt=""
              fill
              sizes="80px"
              className="object-cover"
            />
          ) : null}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-ink group-hover:text-primary">
            {product.name || "Product"}
          </span>
          <span className="block truncate text-xs text-ink/55">
            by {product.sellerName || "Unknown seller"} · {product.categoryName || ""}
          </span>
          <span className="mt-1 flex items-center gap-2">
            {product.averageRating > 0 ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                {Number(product.averageRating).toFixed(1)}
              </span>
            ) : (
              <span className="text-xs text-ink/45">No ratings yet</span>
            )}
            <span className="text-sm font-extrabold text-ink">
              {formatPrice(product.finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs font-medium text-ink/40 line-through">
                {formatPrice(product.regularPrice)}
              </span>
            )}
          </span>
        </span>
      </Link>
    </li>
  );
}

/**
 * Floating AI product assistant for public pages. Sends the
 * visitor's natural-language request to the Express backend
 * (POST /api/ai/recommendations) — Gemini is never called from
 * the browser. Single-turn only: no chat history, no storage,
 * no authentication. Recommendations are the server-resolved
 * public products from the response, each linked to its detail
 * page.
 */
export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [result, setResult] = useState(null); // { reply, recommendations }
  const [errorMessage, setErrorMessage] = useState("");
  const [lastMessage, setLastMessage] = useState("");
  const abortRef = useRef(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const submit = async (rawValue) => {
    const { error, message } = validateAssistantMessage(rawValue);
    if (error) {
      setFieldError(error);
      return;
    }
    setFieldError("");
    setLastMessage(message);
    setStatus("loading");
    setResult(null);
    setErrorMessage("");

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const data = await apiPost(
        "/ai/recommendations",
        { message },
        { signal: controller.signal }
      );
      if (controller.signal.aborted) return;
      setResult({
        reply: typeof data?.reply === "string" ? data.reply : "",
        recommendations: Array.isArray(data?.recommendations)
          ? data.recommendations
          : [],
      });
      setStatus("success");
    } catch (err) {
      if (err?.name === "AbortError" || controller.signal.aborted) return;
      setStatus("error");
      setErrorMessage(
        err?.status === 502 || err?.status === 503
          ? "The AI assistant is temporarily unavailable. Please try again in a moment."
          : err?.message || "Something went wrong. Please try again."
      );
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submit(input);
  };

  const isLoading = status === "loading";

  return (
    <>
      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={open ? "Close AI assistant" : "Open AI product assistant"}
        className="fixed right-4 bottom-4 z-50 flex h-14 items-center gap-2 rounded-full bg-ink px-5 text-sm font-bold text-paper shadow-xl shadow-ink/25 transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none sm:right-6 sm:bottom-6"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Sparkles className="h-5 w-5 text-lime-pop" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">AI Assistant</span>
        <span className="sm:hidden">AI</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="ai-assistant-title"
          className="fixed right-4 bottom-24 z-50 flex max-h-[min(78dvh,640px)] w-[min(92vw,400px)] flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-2xl sm:right-6 sm:bottom-28"
        >
          <div className="flex items-center gap-3 border-b border-ink/8 bg-sand/60 px-5 py-4">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="ai-assistant-title" className="text-base font-extrabold tracking-tight text-ink">
                AI Product Assistant
              </h2>
              <p className="text-xs text-ink/55">
                Describe what you need — we&apos;ll search the marketplace.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI assistant"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4" aria-busy={isLoading}>
            {status === "idle" && (
              <div>
                <p className="text-sm leading-relaxed text-ink/65">
                  Tell me what you&apos;re building or looking for, and
                  I&apos;ll suggest matching products from PixelMart.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => {
                        setInput(prompt);
                        submit(prompt);
                      }}
                      className="rounded-full border border-ink/15 bg-white px-3.5 py-2 text-xs font-bold text-ink/70 transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex flex-col items-center gap-3 py-10 text-center" role="status">
                <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
                <p className="text-sm font-semibold text-ink/70">
                  Finding products for you…
                </p>
              </div>
            )}

            {status === "error" && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-center">
                <TriangleAlert className="mx-auto h-6 w-6 text-red-600" aria-hidden="true" />
                <p className="mt-2 text-sm leading-relaxed text-red-900">
                  {errorMessage}
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => submit(lastMessage || input)}
                  className="mt-3 h-9 rounded-full px-4 font-bold"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Try again
                </Button>
              </div>
            )}

            {status === "success" && result && (
              <div>
                {result.reply && (
                  <p className="text-sm leading-relaxed whitespace-pre-line text-ink/75">
                    {result.reply}
                  </p>
                )}
                {result.recommendations.length > 0 ? (
                  <ul className="mt-4 space-y-2.5">
                    {result.recommendations.map((product) => (
                      <RecommendationCard key={product.id} product={product} />
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-xl bg-sand/60 px-4 py-3 text-sm text-ink/65">
                    No matching products right now.{" "}
                    <Link
                      href="/products"
                      className="font-bold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
                    >
                      Browse all products
                    </Link>
                  </p>
                )}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-ink/8 px-5 py-4" noValidate>
            <label htmlFor="ai-assistant-input" className="sr-only">
              Describe the product you are looking for
            </label>
            <div className="flex items-end gap-2">
              <textarea
                id="ai-assistant-input"
                rows={2}
                autoFocus
                value={input}
                disabled={isLoading}
                maxLength={ASSISTANT_MESSAGE_MAX_LENGTH}
                onChange={(e) => {
                  setInput(e.target.value);
                  setFieldError("");
                }}
                placeholder="e.g. A modern dashboard UI kit for a finance app…"
                aria-invalid={Boolean(fieldError)}
                aria-describedby={fieldError ? "ai-assistant-error" : undefined}
                className="min-w-0 flex-1 resize-none rounded-xl border border-ink/15 bg-white px-4 py-3 text-base shadow-none outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/25 disabled:opacity-50 md:text-sm"
              />
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Ask the AI assistant"
                className="h-11 w-11 shrink-0 rounded-full p-0 shadow-sm"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <SendHorizonal aria-hidden="true" />
                )}
              </Button>
            </div>
            {fieldError ? (
              <p id="ai-assistant-error" role="alert" className="mt-2 text-sm font-medium text-red-700">
                {fieldError}
              </p>
            ) : (
              <p className="mt-2 text-right text-xs text-ink/40" aria-hidden="true">
                {input.trim().length}/{ASSISTANT_MESSAGE_MAX_LENGTH}
              </p>
            )}
          </form>
        </div>
      )}
    </>
  );
}
