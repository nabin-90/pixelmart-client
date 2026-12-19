import Link from "next/link";
import { ArrowRight, Check, CodeXml, LayoutTemplate, Palette, BookOpen } from "lucide-react";

import { Button } from "@/app/components/ui/button";
import Reveal from "@/app/components/ui/Reveal";

const SELLER_POINTS = [
  "Website templates and UI kits",
  "Code packages and graphic assets",
  "Ebooks and practical guides",
];

const SELLER_TILES = [
  { label: "Templates", Icon: LayoutTemplate },
  { label: "Code", Icon: CodeXml },
  { label: "Graphics", Icon: Palette },
  { label: "Ebooks", Icon: BookOpen },
];

export default function SellerCta() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-paper sm:px-10 sm:py-14 lg:px-14">
          <div
            aria-hidden="true"
            className="absolute -top-24 right-10 h-64 w-64 rounded-full bg-lime-pop/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-primary/30 blur-3xl"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="text-xs font-bold tracking-widest text-lime-pop uppercase">
                For creators
              </p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Turn your digital work into{" "}
                <span className="font-display font-normal text-lime-pop italic">
                  income
                </span>
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-paper/70">
                Build something once and sell it again and again on PixelMart.
                Share the files you have already made with people who need
                them.
              </p>
              <ul className="mt-6 space-y-2.5">
                {SELLER_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-2.5 text-[15px] text-paper/85"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime-pop text-ink">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full bg-lime-pop px-7 text-base font-bold text-ink shadow-md hover:bg-lime-pop/90"
                >
                  <Link href="/become-a-seller">
                    Become a Seller
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-12 rounded-full border-white/25 bg-transparent px-7 text-base font-semibold text-paper hover:bg-white/10 hover:text-paper"
                >
                  <Link href="/products">Explore Products</Link>
                </Button>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="grid grid-cols-2 gap-3 sm:gap-4"
            >
              {SELLER_TILES.map((tile, index) => (
                <div
                  key={tile.label}
                  className={`flex flex-col items-start gap-8 rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-sm ${
                    index % 2 === 1 ? "translate-y-4" : ""
                  }`}
                >
                  <tile.Icon className="h-7 w-7 text-lime-pop" />
                  <span className="text-sm font-bold tracking-wide text-paper/85 uppercase">
                    {tile.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
