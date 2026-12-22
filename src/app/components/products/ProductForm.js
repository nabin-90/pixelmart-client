"use client";

import { useState } from "react";
import { ChevronDown, CircleAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { cn } from "@/lib/utils";

const inputClassName =
  "h-12 rounded-xl border-ink/15 bg-white px-4 shadow-none focus-visible:border-primary focus-visible:ring-primary/25";

const textareaClassName =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base shadow-none outline-none transition-shadow placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/25 disabled:opacity-50 md:text-sm";

function FormField({ id, label, error, hint, optional = false, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
        {optional && (
          <span className="ml-2 text-xs font-medium text-ink/45">Optional</span>
        )}
      </label>
      {children}
      {error ? (
        <p
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-destructive"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-ink/50">{hint}</p>
      ) : null}
    </div>
  );
}

function isSafeHttpUrl(value) {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

/**
 * Shared create/edit product form.
 * onSubmit(payload) must call the API and throw on failure (the form
 * displays the error); success handling (toast/redirect) is the
 * caller's job. Server-owned fields are never included in payload.
 */
export default function ProductForm({
  categories = [],
  initialValues = {},
  submitLabel = "Save Product",
  submittingLabel = "Saving…",
  onSubmit,
  digitalFileSlot = null,
}) {
  const [values, setValues] = useState({
    name: initialValues.name || "",
    shortDescription: initialValues.shortDescription || "",
    description: initialValues.description || "",
    categoryId: initialValues.categoryId || "",
    thumbnail: initialValues.thumbnail || "",
    previewImages: initialValues.previewImages || "",
    regularPrice: initialValues.regularPrice ?? "",
    discountPrice: initialValues.discountPrice ?? "",
    tags: initialValues.tags || "",
    software: initialValues.software || "",
    fileType: initialValues.fileType || "",
    fileSize: initialValues.fileSize ?? "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    setFormError("");
  };

  const parsePreviewLines = () =>
    values.previewImages
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

  const validate = () => {
    const nextErrors = {};

    if (!values.name.trim()) nextErrors.name = "Product name is required.";
    else if (values.name.trim().length > 120)
      nextErrors.name = "Product name must be at most 120 characters.";

    if (!values.shortDescription.trim())
      nextErrors.shortDescription = "Short description is required.";
    else if (values.shortDescription.trim().length > 500)
      nextErrors.shortDescription = "Short description must be at most 500 characters.";

    if (!values.description.trim())
      nextErrors.description = "Description is required.";
    else if (values.description.trim().length > 20000)
      nextErrors.description = "Description is too long.";

    if (!values.categoryId) nextErrors.categoryId = "Please choose a category.";

    if (!values.thumbnail.trim()) nextErrors.thumbnail = "Thumbnail URL is required.";
    else if (!isSafeHttpUrl(values.thumbnail.trim()))
      nextErrors.thumbnail = "Enter a valid http(s) thumbnail URL.";

    const previews = parsePreviewLines();
    if (previews.length > 10)
      nextErrors.previewImages = "At most 10 preview images are allowed.";
    else if (previews.some((url) => !isSafeHttpUrl(url)))
      nextErrors.previewImages = "Each preview must be a valid http(s) URL.";

    const regular = Number(values.regularPrice);
    if (values.regularPrice === "" || Number.isNaN(regular))
      nextErrors.regularPrice = "Regular price is required.";
    else if (!Number.isFinite(regular))
      nextErrors.regularPrice = "Regular price must be a valid number.";
    else if (regular <= 0)
      nextErrors.regularPrice = "Regular price must be greater than 0.";

    const discountRaw = String(values.discountPrice).trim();
    if (discountRaw !== "") {
      const discount = Number(discountRaw);
      if (Number.isNaN(discount) || !Number.isFinite(discount))
        nextErrors.discountPrice = "Discount price must be a valid number.";
      else if (discount < 0)
        nextErrors.discountPrice = "Discount price must be at least 0.";
      else if (Number.isFinite(regular) && discount >= regular)
        nextErrors.discountPrice = "Discount price must be less than the regular price.";
    }

    const tagList = values.tags.split(",").map((t) => t.trim()).filter(Boolean);
    if (tagList.length > 20) nextErrors.tags = "At most 20 tags are allowed.";

    if (values.software.trim().length > 100)
      nextErrors.software = "Software must be at most 100 characters.";
    if (values.fileType.trim().length > 30)
      nextErrors.fileType = "File type must be at most 30 characters.";
    if (String(values.fileSize).trim().length > 50)
      nextErrors.fileSize = "File size must be at most 50 characters.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildPayload = () => {
    const payload = {
      name: values.name.trim(),
      shortDescription: values.shortDescription.trim(),
      description: values.description.trim(),
      categoryId: values.categoryId,
      thumbnail: values.thumbnail.trim(),
      previewImages: parsePreviewLines(),
      regularPrice: Number(values.regularPrice),
      discountPrice:
        String(values.discountPrice).trim() === ""
          ? null
          : Number(values.discountPrice),
      tags: values.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };
    if (values.software.trim()) payload.software = values.software.trim();
    if (values.fileType.trim()) payload.fileType = values.fileType.trim();
    if (String(values.fileSize).trim())
      payload.fileSize = String(values.fileSize).trim();
    return payload;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setFormError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(buildPayload());
    } catch (err) {
      const message = err?.message || "Something went wrong. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <FormField id="product-name" label="Product Name" error={errors.name}>
        <Input
          id="product-name"
          type="text"
          placeholder="e.g. Aurora UI Kit for SaaS dashboards"
          value={values.name}
          onChange={setField("name")}
          disabled={isSubmitting}
          className={inputClassName}
        />
      </FormField>

      <FormField id="product-category" label="Category" error={errors.categoryId}>
        <div className="relative">
          <select
            id="product-category"
            value={values.categoryId}
            onChange={setField("categoryId")}
            disabled={isSubmitting}
            className={cn(inputClassName, "w-full appearance-none pr-10 disabled:opacity-50")}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3 h-4.5 w-4.5 -translate-y-1/2 text-ink/45"
            aria-hidden="true"
          />
        </div>
      </FormField>

      <FormField
        id="product-short-description"
        label="Short Description"
        error={errors.shortDescription}
      >
        <textarea
          id="product-short-description"
          rows={2}
          placeholder="One or two sentences shown in search results"
          value={values.shortDescription}
          onChange={setField("shortDescription")}
          disabled={isSubmitting}
          className={textareaClassName}
        />
      </FormField>

      <FormField id="product-description" label="Full Description" error={errors.description}>
        <textarea
          id="product-description"
          rows={6}
          placeholder="Describe what buyers get, what's included, requirements…"
          value={values.description}
          onChange={setField("description")}
          disabled={isSubmitting}
          className={textareaClassName}
        />
      </FormField>

      <FormField id="product-thumbnail" label="Thumbnail URL" error={errors.thumbnail}>
        <Input
          id="product-thumbnail"
          type="url"
          placeholder="https://example.com/thumbnail.jpg"
          value={values.thumbnail}
          onChange={setField("thumbnail")}
          disabled={isSubmitting}
          className={inputClassName}
        />
      </FormField>

      <FormField
        id="product-previews"
        label="Preview Image URLs"
        optional
        error={errors.previewImages}
        hint="One URL per line, up to 10. Leave empty if you have no previews."
      >
        <textarea
          id="product-previews"
          rows={3}
          placeholder={"https://example.com/preview-1.jpg\nhttps://example.com/preview-2.jpg"}
          value={values.previewImages}
          onChange={setField("previewImages")}
          disabled={isSubmitting}
          className={textareaClassName}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="product-regular-price" label="Regular Price (USD)" error={errors.regularPrice}>
          <Input
            id="product-regular-price"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder="49"
            value={values.regularPrice}
            onChange={setField("regularPrice")}
            disabled={isSubmitting}
            className={inputClassName}
          />
        </FormField>
        <FormField
          id="product-discount-price"
          label="Discount Price (USD)"
          optional
          error={errors.discountPrice}
          hint="Leave empty for no discount."
        >
          <Input
            id="product-discount-price"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder="29"
            value={values.discountPrice}
            onChange={setField("discountPrice")}
            disabled={isSubmitting}
            className={inputClassName}
          />
        </FormField>
      </div>

      <FormField
        id="product-tags"
        label="Tags"
        optional
        error={errors.tags}
        hint="Separate tags with commas."
      >
        <Input
          id="product-tags"
          type="text"
          placeholder="ui-kit, dashboard, figma"
          value={values.tags}
          onChange={setField("tags")}
          disabled={isSubmitting}
          className={inputClassName}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-3">
        <FormField id="product-software" label="Software" optional error={errors.software}>
          <Input
            id="product-software"
            type="text"
            placeholder="Figma"
            value={values.software}
            onChange={setField("software")}
            disabled={isSubmitting}
            className={inputClassName}
          />
        </FormField>
        <FormField id="product-file-type" label="File Type" optional error={errors.fileType}>
          <Input
            id="product-file-type"
            type="text"
            placeholder="ZIP"
            value={values.fileType}
            onChange={setField("fileType")}
            disabled={isSubmitting}
            className={inputClassName}
          />
        </FormField>
        <FormField
          id="product-file-size"
          label="File Size"
          optional
          error={errors.fileSize}
          hint="Bytes or display size, e.g. 45 MB."
        >
          <Input
            id="product-file-size"
            type="text"
            placeholder="45600000"
            value={values.fileSize}
            onChange={setField("fileSize")}
            disabled={isSubmitting}
            className={inputClassName}
          />
        </FormField>
      </div>

      {digitalFileSlot}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-12 w-full rounded-full text-base font-bold shadow-md sm:w-auto sm:min-w-56 sm:px-10"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            {submittingLabel}
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  );
}
