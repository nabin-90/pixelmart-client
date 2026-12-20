import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  Eye,
  PackagePlus,
  Search,
  ShoppingBag,
} from "lucide-react";

import Reveal from "@/app/components/ui/Reveal";
import { Button } from "@/app/components/ui/button";

const BUYER_STEPS = [
  {
    Icon: Search,
    title: "Browse approved products",
    description:
      "Search and filter the marketplace by category, then open a listing to preview its images and details.",
  },
  {
    Icon: Eye,
    title: "Preview before you decide",
    description:
      "Each listing shows descriptions, preview imagery, pricing, file type and size, and the creator behind it.",
  },
  {
    Icon: ShoppingBag,
    title: "Buy when checkout opens",
    description:
      "Purchasing and secure downloads arrive in a later phase — for now, listings are presented for browsing and review.",
  },
];

const CREATOR_STEPS = [
  {
    Icon: PackagePlus,
    title: "Submit your product",
    description:
      "Describe your resource with a category, pricing, and thumbnail and preview image URLs from your seller dashboard.",
  },
  {
    Icon: ClipboardCheck,
    title: "Pass admin review",
    description:
      "New and edited listings wait in pending review. They are approved, rejected with a reason, or archived.",
  },
  {
    Icon: Eye,
    title: "Appear in the marketplace",
    description:
      "Approved products go public with your name as the creator, and you can visit your public seller profile anytime.",
  },
];

function StepPanel({ eyebrow, title, steps, cta }) {
  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-xs font-bold tracking-widest text-primary uppercase">
        {eyebrow}
      </p>
      <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
        {title}
      </h3>
      <ol className="mt-6 space-y-5">
        {steps.map(({ Icon, title: stepTitle, description }, index) => (
          <li key={stepTitle} className="flex gap-4">
            <span className="relative shrink-0">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5.5 w-5.5" aria-hidden="true" />
              </span>
              <span
                aria-hidden="true"
                className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-lime-pop text-[11px] font-extrabold text-ink ring-2 ring-white"
              >
                {index + 1}
              </span>
            </span>
            <span>
              <strong className="block font-bold text-ink">{stepTitle}</strong>
              <span className="mt-1 block text-sm leading-relaxed text-ink/60">
                {description}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-7">{cta}</div>
    </div>
  );
}

export default function HowItWorks() {
  return (
    <section className="border-b border-border bg-white/50">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-ink/70 uppercase shadow-sm">
              <span className="h-2 w-2 rounded-full bg-primary" />
              How it works
            </span>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl">
              From listing to{" "}
              <span className="font-display font-normal text-primary italic">
                launch
              </span>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-pretty text-ink/65">
              PixelMart keeps things simple on both sides: buyers only see
              reviewed products, and creators get a clear path from submission
              to the public marketplace.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <Reveal className="h-full">
            <StepPanel
              eyebrow="For buyers"
              title="Discover with confidence"
              steps={BUYER_STEPS}
              cta={
                <Button
                  asChild
                  className="h-11 rounded-full px-6 font-bold shadow-sm"
                >
                  <Link href="/products">
                    <Search className="h-4 w-4" aria-hidden="true" />
                    Explore Products
                  </Link>
                </Button>
              }
            />
          </Reveal>
          <Reveal delay={0.1} className="h-full">
            <StepPanel
              eyebrow="For creators"
              title="Sell what you've made"
              steps={CREATOR_STEPS}
              cta={
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-full bg-white px-6 font-semibold"
                >
                  <Link href="/about">
                    How selling works
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              }
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
