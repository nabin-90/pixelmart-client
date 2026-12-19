import Link from "next/link";
import {
  BookOpen,
  CodeXml,
  Component,
  LayoutTemplate,
  Palette,
} from "lucide-react";

import Logo from "@/app/components/layout/Logo";

const MARKETPLACE_ITEMS = [
  { label: "Website Templates", Icon: LayoutTemplate },
  { label: "UI Kits", Icon: Component },
  { label: "Code Packages", Icon: CodeXml },
  { label: "Graphics", Icon: Palette },
  { label: "Ebooks", Icon: BookOpen },
];

/**
 * Two-column shell for the Login / Register pages: an ink brand panel
 * on large screens and a focused form column on all screens.
 */
export default function AuthShell({ children }) {
  return (
    <div className="grid flex-1 lg:min-h-[calc(100vh-4.5rem)] lg:grid-cols-[1fr_1.1fr]">
      {/* Brand panel (large screens) */}
      <aside className="relative hidden overflow-hidden bg-ink text-paper lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          aria-hidden="true"
          className="absolute -top-28 -right-20 h-80 w-80 rounded-full bg-primary/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-lime-pop/15 blur-3xl"
        />

        <div className="relative">
          <Link
            href="/"
            aria-label="PixelMart home"
            className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-lime-pop/70"
          >
            <Logo tone="light" />
          </Link>
        </div>

        <div className="relative">
          <p className="text-sm font-bold tracking-widest text-lime-pop uppercase">
          Buy &amp; sell digital products
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-balance xl:text-[2.75rem]">
            Work that is{" "}
            <span className="font-display font-normal text-lime-pop italic">
              already done
            </span>
            , ready for your next project.
          </h2>
          <ul className="mt-8 space-y-3">
            {MARKETPLACE_ITEMS.map((item) => (
              <li
                key={item.label}
                className="flex items-center gap-3 text-[15px] font-medium text-paper/80"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/5">
                  <item.Icon className="h-4.5 w-4.5 text-lime-pop" aria-hidden="true" />
                </span>
                {item.label}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-paper/50">
          One account for buying and selling on PixelMart.
        </p>
      </aside>

      {/* Form column */}
      <section className="flex items-center justify-center bg-paper px-4 py-10 sm:px-8 sm:py-14">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <Link
              href="/"
              aria-label="PixelMart home"
              className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <Logo />
            </Link>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
