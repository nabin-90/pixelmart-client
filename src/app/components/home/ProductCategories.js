"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CodeXml,
  Component,
  Layers,
  LayoutTemplate,
  Palette,
  PenTool,
  Presentation,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";

import Reveal from "@/app/components/ui/Reveal";
import { Button } from "@/app/components/ui/button";
import { apiGet } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS = {
  "website-templates": LayoutTemplate,
  "ui-kits": Component,
  "source-code": CodeXml,
  graphics: Palette,
  illustrations: PenTool,
  ebooks: BookOpen,
  "presentation-templates": Presentation,
};

const CATEGORY_DESCRIPTIONS = {
  "website-templates":
    "Launch-ready website and landing page templates for brands, stores and portfolios.",
  "ui-kits":
    "Design systems, components and screens that help you design products faster.",
  "source-code":
    "Starters, snippets and building blocks developers can drop into real projects.",
  graphics:
    "Illustrations, icon sets, textures and visual assets for polished products.",
  illustrations:
    "Original illustrations and artwork for brands, products and publishing.",
  ebooks:
    "Guides and resources from creators on design, code and building a business.",
  "presentation-templates":
    "Polished slide decks for pitches, talks and reports.",
};

const TILE_CLASSES = [
  "bg-primary/10 text-primary",
  "bg-ink text-lime-pop",
  "bg-lime-pop/50 text-ink",
  "bg-primary text-white",
  "bg-sand text-ink",
];

export default function ProductCategories() {
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, categories: null, error: "" });
  const requestKey = `categories#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isLoading = !isCurrent && result.categories === null && !result.error;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/categories", { signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({ key: requestKey, categories: Array.isArray(data) ? data : [], error: "" });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            categories: null,
            error: err?.message || "Could not load categories.",
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey]);

  return (
    <section className="border-y border-border bg-white/50">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <Reveal>
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-ink/70 uppercase">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Browse by type
            </span>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl">
              Everything{" "}
              <span className="font-display font-normal text-primary italic">
                digital
              </span>
              , in one place
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-pretty text-ink/65">
              Whether you are launching a site, designing an app or levelling
              up your skills, start with the kind of digital product you need.
            </p>
          </div>
        </Reveal>

        {isLoading ? (
          <div
            aria-busy="true"
            aria-label="Loading categories"
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl border border-ink/10 bg-white p-6"
              >
                <div className="h-12 w-12 rounded-xl bg-sand" />
                <div className="mt-5 h-5 w-3/4 rounded-md bg-ink/10" />
                <div className="mt-2 h-4 w-full rounded-md bg-ink/10" />
                <div className="mt-1.5 h-4 w-2/3 rounded-md bg-ink/10" />
              </div>
            ))}
          </div>
        ) : result.error && isCurrent ? (
          <div
            role="alert"
            className="mt-10 flex flex-wrap items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-4 text-sm font-medium text-destructive"
          >
            <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="flex-1">Categories couldn&apos;t be loaded: {result.error}</span>
            <Button
              type="button"
              variant="outline"
              onClick={() => setNonce((n) => n + 1)}
              className="h-10 rounded-full px-5 text-sm font-bold"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : result.categories && result.categories.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-ink/10 bg-white px-5 py-8 text-center text-[15px] text-ink/60">
            Categories are being prepared — check back soon.
          </p>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(result.categories || []).map((category, index) => {
              const Icon = CATEGORY_ICONS[category.slug] || Layers;
              const description =
                CATEGORY_DESCRIPTIONS[category.slug] ||
                "Digital products from independent creators.";
              return (
                <Reveal key={category.id} delay={Math.min(index * 0.08, 0.4)} className="h-full">
                  <Link
                    href={`/products?category=${encodeURIComponent(category.slug)}`}
                    className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-6 shadow-[0_1px_2px_rgba(23,25,35,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_22px_40px_-20px_rgba(91,92,226,0.4)] focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
                  >
                    <span
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-xl",
                        TILE_CLASSES[index % TILE_CLASSES.length]
                      )}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-bold tracking-tight text-ink">
                      {category.name}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/60">
                      {description}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-primary">
                      Explore
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
