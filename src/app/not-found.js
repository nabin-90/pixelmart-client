import Link from "next/link";

import Logo from "@/app/components/layout/Logo";
import { Button } from "@/app/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <Logo />
      <p className="mt-8 font-display text-6xl text-primary italic">404</p>
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-ink/60">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild className="h-11 rounded-full px-6 font-bold">
          <Link href="/">Go home</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-11 rounded-full px-6 font-semibold"
        >
          <Link href="/products">Explore products</Link>
        </Button>
      </div>
    </main>
  );
}
