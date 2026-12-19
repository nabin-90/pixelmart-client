import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { formatPrice } from "@/lib/format";

export default function ProductCard({ product }) {
  const hasDiscount =
    product.discountPrice != null &&
    product.discountPrice < product.regularPrice;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.finalPrice / product.regularPrice) * 100)
    : 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_1px_2px_rgba(23,25,35,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_22px_40px_-20px_rgba(91,92,226,0.4)]">
      <Link
        href={`/products/${product.id}`}
        aria-label={`View details for ${product.name}`}
        className="relative block aspect-[4/3] overflow-hidden bg-sand focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
      >
        <Image
          src={product.thumbnail}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink uppercase shadow-sm">
          {product.categoryName}
        </span>
        {hasDiscount && discountPercent > 0 && (
          <span className="absolute top-3 right-3 rounded-full bg-lime-pop px-2.5 py-1 text-[11px] font-extrabold text-ink shadow-sm">
            −{discountPercent}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-base leading-snug font-bold tracking-tight text-ink">
          <Link
            href={`/products/${product.id}`}
            className="transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-none"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 truncate text-sm text-ink/55">
          by{" "}
          <span className="font-semibold text-ink/75">{product.sellerName}</span>
        </p>

        <div className="mt-2 flex h-5 items-center">
          {product.averageRating > 0 ? (
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink">
              <Star
                className="h-4 w-4 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              {Number(product.averageRating).toFixed(1)}
            </span>
          ) : (
            <span className="text-xs font-medium text-ink/45">
              No ratings yet
            </span>
          )}
        </div>

        <div className="mt-auto flex items-baseline gap-2 pt-4">
          <span className="text-lg font-extrabold tracking-tight text-ink">
            {formatPrice(product.finalPrice)}
          </span>
          {hasDiscount && (
            <span className="text-sm font-medium text-ink/40 line-through">
              {formatPrice(product.regularPrice)}
            </span>
          )}
        </div>

        <Button
          asChild
          className="mt-4 h-11 w-full rounded-full font-bold shadow-sm"
        >
          <Link href={`/products/${product.id}`}>View Details</Link>
        </Button>
      </div>
    </article>
  );
}
