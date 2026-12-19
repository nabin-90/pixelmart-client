import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CodeXml,
  Component,
  LayoutTemplate,
  Palette,
} from "lucide-react";

import Reveal from "@/app/components/ui/Reveal";

const CATEGORIES = [
  {
    title: "Website Templates",
    description:
      "Launch-ready website and landing page templates for brands, stores and portfolios.",
    search: "website templates",
    Icon: LayoutTemplate,
    tileClass: "bg-primary/10 text-primary",
  },
  {
    title: "UI Kits",
    description:
      "Design systems, components and screens that help you design products faster.",
    search: "ui kits",
    Icon: Component,
    tileClass: "bg-ink text-lime-pop",
  },
  {
    title: "Code Packages",
    description:
      "Starters, snippets and building blocks developers can drop into real projects.",
    search: "code packages",
    Icon: CodeXml,
    tileClass: "bg-lime-pop/50 text-ink",
  },
  {
    title: "Graphics",
    description:
      "Illustrations, icon sets, textures and visual assets for polished products.",
    search: "graphics",
    Icon: Palette,
    tileClass: "bg-primary text-white",
  },
  {
    title: "Ebooks",
    description:
      "Guides and resources from creators on design, code and building a business.",
    search: "ebooks",
    Icon: BookOpen,
    tileClass: "bg-sand text-ink",
  },
];

export default function ProductCategories() {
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

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {CATEGORIES.map((category, index) => (
            <Reveal key={category.title} delay={index * 0.08} className="h-full">
              <Link
                href={`/products?search=${encodeURIComponent(category.search)}`}
                className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-6 shadow-[0_1px_2px_rgba(23,25,35,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_22px_40px_-20px_rgba(91,92,226,0.4)] focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${category.tileClass}`}
                >
                  <category.Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-bold tracking-tight text-ink">
                  {category.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/60">
                  {category.description}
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
          ))}
        </div>
      </div>
    </section>
  );
}
