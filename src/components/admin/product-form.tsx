"use client";

import Image from "next/image";
import { useActionState } from "react";

import { saveProduct } from "@/actions/admin-products";
import { Button } from "@/components/ui/button";
import { SHOE_SIZES } from "@/lib/catalog-filters";
import type { AdminProduct } from "@/lib/queries/admin";

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

/** Add or edit a product: details, images and stock per size, in one form. */
export function ProductForm({
  product,
  categories,
}: {
  product?: AdminProduct;
  categories: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(saveProduct, {});
  const stockBySize = new Map(product?.sizes.map((s) => [s.size, s.stock]));

  return (
    <form action={formAction} className="space-y-8">
      {product && <input type="hidden" name="id" value={product.id} />}

      <section className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-medium">
          <span>Name</span>
          <input name="name" required defaultValue={product?.name} className={inputClass} />
        </label>
        <label className="space-y-1 text-sm font-medium">
          <span>Slug (used in the web address)</span>
          <input
            name="slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            placeholder="e.g. ridge-chelsea-boot"
            defaultValue={product?.slug}
            className={inputClass}
          />
        </label>
        <label className="space-y-1 text-sm font-medium">
          <span>Category</span>
          <select name="categoryId" required defaultValue={product?.category_id ?? ""} className={inputClass}>
            <option value="" disabled>
              Choose…
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium">
          <span>Price (AED, VAT included)</span>
          <input
            name="priceAed"
            type="number"
            min={2}
            step={0.01}
            required
            defaultValue={product ? (product.price_fils / 100).toFixed(2) : ""}
            className={inputClass}
          />
        </label>
        <label className="space-y-1 text-sm font-medium sm:col-span-2">
          <span>Description</span>
          <textarea
            name="description"
            rows={4}
            maxLength={2000}
            defaultValue={product?.description}
            className={`${inputClass} h-auto py-2`}
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={product?.is_active ?? true}
            className="size-4 accent-foreground"
          />
          Active (shown in the shop)
        </label>
      </section>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold">Stock per size (EU)</legend>
        <p className="text-xs text-muted-foreground">Leave a size empty if you don’t sell it.</p>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {SHOE_SIZES.map((size) => (
            <label key={size} className="space-y-1 text-sm font-medium">
              <span>{size}</span>
              <input
                name={`stock_${size}`}
                type="number"
                min={0}
                step={1}
                defaultValue={stockBySize.get(size) ?? ""}
                className={inputClass}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold">Images</legend>
        {product && product.images.length > 0 && (
          <ul className="flex flex-wrap gap-4">
            {product.images.map((src) => (
              <li key={src} className="w-28 space-y-1">
                <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover"
                    unoptimized={src.endsWith(".svg")}
                  />
                </div>
                <label className="flex items-center gap-1 text-xs">
                  <input type="checkbox" name="removeImages" value={src} className="accent-foreground" />
                  Remove
                </label>
              </li>
            ))}
          </ul>
        )}
        <label className="block space-y-1 text-sm font-medium">
          <span>Upload new images</span>
          <input
            name="images"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            className="block text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-2 file:font-semibold file:text-primary-foreground"
          />
          <span className="block text-xs font-normal text-muted-foreground">
            JPG, PNG, WebP or AVIF. Up to 4 MB in total. The first image is the main photo.
          </span>
        </label>
      </fieldset>

      {state.error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending} className="h-11 px-6">
        {pending ? "Saving…" : product ? "Save changes" : "Create product"}
      </Button>
    </form>
  );
}
