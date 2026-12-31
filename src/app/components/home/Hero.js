"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CodeXml,
  Component,
  LayoutTemplate,
  Palette,
  Search,
  Sparkles,
} from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import Reveal from "@/app/components/ui/Reveal";

// Popular category shortcuts: each links to the marketplace with
// the canonical category slug filter active (not a text search).
const POPULAR_CATEGORIES = [
  { label: "UI Kits", slug: "ui-kits" },
  { label: "Website Templates", slug: "website-templates" },
  { label: "Source Code", slug: "source-code" },
  { label: "Graphics", slug: "graphics" },
  { label: "Ebooks", slug: "ebooks" },
];

function BrowserMock() {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_24px_50px_-20px_rgba(23,25,35,0.35)]">
      <div className="flex items-center gap-2 border-b border-ink/8 bg-sand/70 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-lime-pop" />
        <span className="ml-2 h-4 flex-1 rounded-full bg-white" />
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="h-3 w-14 rounded-full bg-ink" />
          <span className="flex gap-2">
            <span className="h-2 w-8 rounded-full bg-ink/20" />
            <span className="h-2 w-8 rounded-full bg-ink/20" />
            <span className="h-2 w-8 rounded-full bg-ink/20" />
          </span>
        </div>
        <div className="mt-5 space-y-2">
          <span className="block h-4 w-4/5 rounded-full bg-ink/85" />
          <span className="block h-4 w-3/5 rounded-full bg-lime-pop" />
          <span className="block h-2.5 w-2/3 rounded-full bg-ink/25" />
          <span className="block h-2.5 w-1/2 rounded-full bg-ink/25" />
        </div>
        <span className="mt-5 block h-8 w-24 rounded-full bg-primary" />
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <span className="block h-12 rounded-lg bg-sand" />
          <span className="block h-12 rounded-lg bg-primary/15" />
          <span className="block h-12 rounded-lg bg-lime-pop/50" />
        </div>
      </div>
      <p className="flex items-center gap-1.5 border-t border-ink/8 px-4 py-2.5 text-[11px] font-bold tracking-wide text-ink/60 uppercase">
        <LayoutTemplate className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        Website Template
      </p>
    </div>
  );
}

function UiKitMock() {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-[0_20px_40px_-18px_rgba(23,25,35,0.35)]">
      <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-ink/60 uppercase">
        <Component className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        UI Kit
      </p>
      <div className="mt-3 flex gap-2">
        <span className="h-6 w-6 rounded-full bg-primary" />
        <span className="h-6 w-6 rounded-full bg-lime-pop ring-1 ring-ink/10" />
        <span className="h-6 w-6 rounded-full bg-ink" />
        <span className="h-6 w-6 rounded-full bg-sand ring-1 ring-ink/10" />
      </div>
      <div className="mt-3.5 flex gap-2">
        <span className="h-7 w-16 rounded-full bg-ink" />
        <span className="h-7 w-14 rounded-full border border-ink/20" />
      </div>
      <span className="mt-3 block h-2.5 w-20 rounded-full bg-ink/20" />
    </div>
  );
}

function CodeMock() {
  return (
    <div className="rounded-2xl bg-ink p-4 shadow-[0_24px_45px_-18px_rgba(23,25,35,0.55)]">
      <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-paper/60 uppercase">
        <CodeXml className="h-3.5 w-3.5 text-lime-pop" aria-hidden="true" />
        Code Package
      </p>
      <div className="mt-3 space-y-1.5 font-mono text-[10px] leading-relaxed sm:text-[11px]">
        <p>
          <span className="text-lime-pop">const</span>{" "}
          <span className="text-paper">hero</span>{" "}
          <span className="text-paper/50">=</span>{" "}
          <span className="text-[#a5a6ff]">buildHero</span>
          <span className="text-paper/50">{"({})"}</span>
        </p>
        <p className="text-paper/60">{"<section class=\"hero\">"}</p>
        <p className="pl-3 text-paper/80">{"<h1>Ship faster</h1>"}</p>
        <p className="text-paper/60">{"</section>"}</p>
      </div>
    </div>
  );
}

function EbookMock() {
  return (
    <div className="rounded-2xl bg-lime-pop p-4 shadow-[0_20px_40px_-18px_rgba(23,25,35,0.4)]">
      <BookOpen className="h-6 w-6 text-ink" aria-hidden="true" />
      <p className="mt-2.5 text-[11px] font-bold tracking-wide text-ink/70 uppercase">
        Ebook
      </p>
      <span className="mt-2 block h-3 w-4/5 rounded-full bg-ink/80" />
      <span className="mt-1.5 block h-3 w-3/5 rounded-full bg-ink/80" />
      <span className="mt-2.5 block h-2 w-2/3 rounded-full bg-ink/35" />
    </div>
  );
}

function GraphicsMock() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-brand-dark to-ink p-4 shadow-[0_20px_40px_-18px_rgba(91,92,226,0.6)]">
      <span
        aria-hidden="true"
        className="absolute -right-4 -bottom-6 h-16 w-16 rounded-full bg-lime-pop/70"
      />
      <span
        aria-hidden="true"
        className="absolute top-3 right-10 h-5 w-5 rounded-full bg-white/35"
      />
      <Palette className="relative h-6 w-6 text-white" aria-hidden="true" />
      <p className="relative mt-2.5 text-[11px] font-bold tracking-wide text-white/85 uppercase">
        Graphics
      </p>
      <span className="relative mt-2 block h-2.5 w-16 rounded-full bg-white/70" />
    </div>
  );
}

export default function Hero() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const shouldReduceMotion = useReducedMotion();

  const handleSearch = (event) => {
    event.preventDefault();
    const query = keyword.trim();
    router.push(
      query ? `/products?search=${encodeURIComponent(query)}` : "/products"
    );
  };

  const floatProps = (delay = 0, duration = 5) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { y: 0 },
          animate: { y: [0, -8, 0] },
          transition: { duration, delay, repeat: Infinity, ease: "easeInOut" },
        };

  return (
    <section className="relative overflow-hidden">
      <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-20 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:pb-24">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-ink/70 uppercase shadow-sm">
              <span className="h-2 w-2 rounded-full bg-lime-pop ring-1 ring-ink/15" />
              Digital Products Marketplace
            </span>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance text-ink sm:text-5xl lg:text-[3.4rem]">
              Great digital products,{" "}
              <span className="font-display font-normal text-primary italic">
                ready
              </span>{" "}
              to make yours.
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-ink/65">
              Buy website templates, UI kits, code packages, graphics and
              ebooks from independent creators — and start building with work
              that is already done.
            </p>
          </Reveal>

          <Reveal delay={0.24}>
            <form
              onSubmit={handleSearch}
              role="search"
              className="mt-8 flex max-w-xl items-center gap-1.5 rounded-full border border-ink/10 bg-white p-1.5 shadow-[0_18px_40px_-18px_rgba(23,25,35,0.35)] transition-shadow focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/15"
            >
              <Search
                className="ml-3 h-5 w-5 shrink-0 text-ink/40"
                aria-hidden="true"
              />
              <label htmlFor="hero-search" className="sr-only">
                Search digital products
              </label>
              <Input
                id="hero-search"
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Search templates, UI kits, code…"
                className="h-11 border-0 bg-transparent px-2 shadow-none focus-visible:border-transparent focus-visible:ring-0 md:text-base"
              />
              <Button
                type="submit"
                size="lg"
                className="h-11 shrink-0 rounded-full px-5 font-semibold sm:px-7"
              >
                Search
              </Button>
            </form>
          </Reveal>

          <Reveal delay={0.32}>
            <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm text-ink/55">
              <span className="font-semibold">Popular:</span>
              {POPULAR_CATEGORIES.map(({ label, slug }) => (
                <Link
                  key={slug}
                  href={`/products?category=${encodeURIComponent(slug)}`}
                  className="rounded-full bg-ink/5 px-3 py-1 font-medium text-ink/70 transition-colors hover:bg-lime-pop/60 hover:text-ink"
                >
                  {label}
                </Link>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.4}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full px-7 text-base font-semibold shadow-md"
              >
                <Link href="/products">
                  Explore Products
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 rounded-full bg-white/60 px-7 text-base font-semibold"
              >
                <Link href="/become-a-seller">
                  <Sparkles aria-hidden="true" />
                  Become a Seller
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>

        {/* Pure CSS composition previewing the asset types sold on PixelMart */}
        <Reveal delay={0.2} y={24}>
          <div
            aria-hidden="true"
            className="relative mx-auto h-[24rem] w-full max-w-xl sm:h-[29rem]"
          >
            <div className="absolute inset-4 rounded-[2rem] border border-ink/10 bg-sand/50" />
            <div className="absolute top-10 right-10 h-40 w-40 rounded-full bg-lime-pop/40 blur-3xl" />
            <div className="absolute bottom-8 left-8 h-44 w-44 rounded-full bg-primary/25 blur-3xl" />

            <motion.div
              className="absolute top-16 left-2 w-[66%] sm:top-20 sm:left-6"
              {...floatProps(0, 6)}
            >
              <div className="-rotate-2">
                <BrowserMock />
              </div>
            </motion.div>

            <motion.div
              className="absolute top-0 right-0 w-[46%] sm:right-2"
              {...floatProps(0.6, 5)}
            >
              <div className="rotate-3">
                <UiKitMock />
              </div>
            </motion.div>

            <motion.div
              className="absolute top-[42%] right-0 w-[42%] sm:right-4"
              {...floatProps(1.1, 5.5)}
            >
              <div className="-rotate-3">
                <GraphicsMock />
              </div>
            </motion.div>

            <motion.div
              className="absolute right-6 bottom-0 w-[56%] sm:right-10"
              {...floatProps(0.3, 6.5)}
            >
              <div className="rotate-2">
                <CodeMock />
              </div>
            </motion.div>

            <motion.div
              className="absolute bottom-4 left-0 w-[38%] sm:left-4"
              {...floatProps(1.5, 5)}
            >
              <div className="-rotate-4">
                <EbookMock />
              </div>
            </motion.div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
