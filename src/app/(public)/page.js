import Hero from "@/app/components/home/Hero";
import ProductCategories from "@/app/components/home/ProductCategories";
import {
  FeaturedProducts,
  TrendingProducts,
} from "@/app/components/home/ProductShowcase";
import SellerCta from "@/app/components/home/SellerCta";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProductCategories />
      <FeaturedProducts />
      <TrendingProducts />
      <SellerCta />
    </>
  );
}
