"use client";

import { useState } from "react";
import { ChevronDown, RotateCcw, SlidersHorizontal } from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";

const SORT_OPTIONS = [
  { value: "recently-added", label: "Recently added" },
  { value: "price-low-to-high", label: "Price: Low to High" },
  { value: "price-high-to-low", label: "Price: High to Low" },
  { value: "best-selling", label: "Best selling" },
];

const RATING_OPTIONS = [
  { value: "", label: "Any rating" },
  { value: "3", label: "3 & up" },
  { value: "4", label: "4 & up" },
  { value: "4.5", label: "4.5 & up" },
];

function FilterField({ id, label, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-ink"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

const selectClassName =
  "h-12 w-full appearance-none rounded-xl border border-ink/15 bg-white px-4 pr-10 shadow-none outline-none transition-shadow focus:border-primary focus:ring-4 focus:ring-primary/25";

export default function ProductFilters({
  categories = [],
  values,
  onApply,
  onReset,
}) {
  const [category, setCategory] = useState(values.category || "");
  const [sort, setSort] = useState(values.sort || "recently-added");
  const [minPrice, setMinPrice] = useState(values.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(values.maxPrice || "");
  const [minRating, setMinRating] = useState(values.minRating || "");
  const [fileType, setFileType] = useState(values.fileType || "");

  const handleSubmit = (event) => {
    event.preventDefault();
    onApply({ category, sort, minPrice, maxPrice, minRating, fileType });
  };

  const handleReset = () => {
    setCategory("");
    setSort("recently-added");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setFileType("");
    onReset();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-ink/10 bg-white p-5 shadow-[0_1px_2px_rgba(23,25,35,0.06)]"
    >
      <h2 className="flex items-center gap-2 text-base font-extrabold tracking-tight text-ink">
        <SlidersHorizontal className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
        Filters
      </h2>

      <div className="mt-5 space-y-4">
        <FilterField id="filter-category" label="Category">
          <div className="relative">
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={selectClassName}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4.5 w-4.5 -translate-y-1/2 text-ink/45"
              aria-hidden="true"
            />
          </div>
        </FilterField>

        <FilterField id="filter-sort" label="Sort by">
          <div className="relative">
            <select
              id="filter-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className={selectClassName}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4.5 w-4.5 -translate-y-1/2 text-ink/45"
              aria-hidden="true"
            />
          </div>
        </FilterField>

        <div className="grid grid-cols-2 gap-3">
          <FilterField id="filter-min-price" label="Min price">
            <Input
              id="filter-min-price"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              placeholder="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="h-12 rounded-xl border-ink/15 bg-white px-3 shadow-none focus-visible:border-primary focus-visible:ring-primary/25"
            />
          </FilterField>
          <FilterField id="filter-max-price" label="Max price">
            <Input
              id="filter-max-price"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              placeholder="Any"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="h-12 rounded-xl border-ink/15 bg-white px-3 shadow-none focus-visible:border-primary focus-visible:ring-primary/25"
            />
          </FilterField>
        </div>

        <FilterField id="filter-rating" label="Minimum rating">
          <div className="relative">
            <select
              id="filter-rating"
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className={selectClassName}
            >
              {RATING_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4.5 w-4.5 -translate-y-1/2 text-ink/45"
              aria-hidden="true"
            />
          </div>
        </FilterField>

        <FilterField id="filter-file-type" label="File type">
          <Input
            id="filter-file-type"
            type="text"
            placeholder="e.g. ZIP"
            value={fileType}
            onChange={(e) => setFileType(e.target.value)}
            className="h-12 rounded-xl border-ink/15 bg-white px-4 shadow-none focus-visible:border-primary focus-visible:ring-primary/25"
          />
        </FilterField>
      </div>

      <Button
        type="submit"
        className="mt-6 h-11 w-full rounded-full font-bold shadow-sm"
      >
        Apply Filters
      </Button>
      <Button
        type="button"
        variant="ghost"
        onClick={handleReset}
        className="mt-2 h-10 w-full rounded-full text-sm font-semibold text-ink/60 hover:text-ink"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Reset all filters
      </Button>
    </form>
  );
}
