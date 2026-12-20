
"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Compass,
  FileText,
  BadgeCheck,
  Palette,
} from "lucide-react";

const benefits = [
  {
    icon: Compass,
    number: "01",
    title: "Discover with ease",
    description:
      "Explore digital resources by category, search for what you need, and refine results with practical filters and sorting.",
  },
  {
    icon: FileText,
    number: "02",
    title: "Know what you're choosing",
    description:
      "Review product descriptions, preview images, pricing, supported software, and file information before making a decision.",
  },
  {
    icon: BadgeCheck,
    number: "03",
    title: "Reviewed product listings",
    description:
      "New product submissions are reviewed by admins. Only approved products become visible in the public marketplace.",
  },
  {
    icon: Palette,
    number: "04",
    title: "Built for creators",
    description:
      "Sellers can publish and manage their digital products, track review status, and showcase approved work through a public profile.",
  },
];

export default function WhyChoosePixelMart() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="why-pixelmart-heading"
      className="relative overflow-hidden bg-paper px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mx-auto mb-14 max-w-2xl text-center sm:mb-16"
        >
          <span className="mb-4 inline-flex items-center rounded-full border border-brand/20 bg-brand/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Why PixelMart
          </span>

          <h2
            id="why-pixelmart-heading"
            className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl"
          >
            Everything you need to discover
            <span className="font-serif font-normal italic text-brand">
              {" "}great digital work.
            </span>
          </h2>

          <p className="mt-5 text-base leading-7 text-ink/60 sm:text-lg">
            A thoughtfully organized marketplace that makes finding
            digital resources easier and gives creators a place to
            showcase their work.
          </p>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.article
                key={benefit.number}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, y: 24 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: shouldReduceMotion ? 0 : index * 0.08,
                }}
                className="group flex min-h-[265px] flex-col rounded-2xl border border-ink/10 bg-white/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-ink/5 sm:p-7"
              >
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-lime-pop text-ink transition-transform duration-300 group-hover:rotate-[-5deg] group-hover:scale-110">
                    <Icon size={23} strokeWidth={1.8} />
                  </div>

                  <span className="text-sm font-semibold tracking-wider text-ink/30">
                    {benefit.number}
                  </span>
                </div>

                <h3 className="mb-3 text-lg font-bold tracking-tight text-ink">
                  {benefit.title}
                </h3>

                <p className="text-sm leading-7 text-ink/60">
                  {benefit.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
