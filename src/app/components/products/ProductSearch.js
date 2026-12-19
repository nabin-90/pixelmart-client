"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";

export default function ProductSearch({ initialValue = "", onSearch }) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  const handleClear = () => {
    setValue("");
    onSearch("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex w-full max-w-xl items-center gap-1.5 rounded-full border border-ink/10 bg-white p-1.5 shadow-[0_14px_30px_-16px_rgba(23,25,35,0.35)] focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/15"
    >
      <Search
        className="ml-3 h-5 w-5 shrink-0 text-ink/40"
        aria-hidden="true"
      />
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <Input
        id="product-search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search products, tags, software…"
        className="h-11 border-0 bg-transparent px-2 shadow-none focus-visible:border-transparent focus-visible:ring-0 md:text-base [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      )}
      <Button
        type="submit"
        className="h-11 shrink-0 rounded-full px-5 font-semibold sm:px-6"
      >
        Search
      </Button>
    </form>
  );
}
