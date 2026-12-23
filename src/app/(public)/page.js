import Hero from "@/app/components/home/Hero";
import HowItWorks from "@/app/components/home/HowItWorks";
import ProductCategories from "@/app/components/home/ProductCategories";
import {
  FeaturedProducts,
  TrendingProducts,
} from "@/app/components/home/ProductShowcase";
import SellerCta from "@/app/components/home/SellerCta";
import WhyChoosePixelMart from "@/app/components/home/WhyChoosePixelMart";
import FeaturedCreators from "@/app/components/home/FeaturedCreators";
import CustomerReviews from "@/app/components/home/CustomerReviews";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProductCategories />
      <FeaturedProducts />
      <TrendingProducts />
      <FeaturedCreators />
      <CustomerReviews />
      <HowItWorks />
      <WhyChoosePixelMart />
      <SellerCta />
    </>
  );
}
