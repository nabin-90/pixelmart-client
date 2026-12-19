import Reveal from "@/app/components/ui/Reveal";
import ProductCard from "@/app/components/products/ProductCard";

export default function ProductGrid({ products }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product, index) => (
        <Reveal
          key={product.id}
          delay={Math.min(index * 0.06, 0.3)}
          className="h-full"
        >
          <ProductCard product={product} />
        </Reveal>
      ))}
    </div>
  );
}
