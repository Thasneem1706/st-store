"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { CATALOG_TAG } from "@/lib/queries/catalog";
import { createClient } from "@/lib/supabase/server";
import { parseProductForm, validateImages } from "@/lib/validation";

export type ProductFormState = { error?: string };

const BUCKET = "product-images";

/**
 * Creates or updates a product, uploads its new images and saves stock
 * per size. Runs as the logged-in admin, so Row Level Security (and the
 * storage policies) also check the admin role.
 */
export async function saveProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const parsed = parseProductForm(formData);
  if (!parsed.success) return { error: parsed.error };
  const product = parsed.data;

  const files = formData
    .getAll("images")
    .filter((value): value is File => value instanceof File && value.size > 0);
  const imageError = validateImages(files);
  if (imageError) return { error: imageError };

  const supabase = await createClient();
  const productId = product.id ?? crypto.randomUUID();

  // Start from the images saved in the database (never trust a list sent
  // by the browser), minus the ones the admin chose to remove.
  let images: string[] = [];
  if (product.id) {
    const { data: existing } = await supabase
      .from("products")
      .select("images")
      .eq("id", product.id)
      .single();
    images = (existing?.images ?? []).filter((url) => !product.removeImages.includes(url));
  }

  // Upload new images to Supabase Storage
  for (const file of files) {
    const extension = file.type.split("/")[1];
    const path = `products/${productId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type });
    if (error) return { error: `Image upload failed: ${error.message}` };
    images.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
  }

  const row = {
    name: product.name,
    slug: product.slug,
    category_id: product.categoryId,
    description: product.description,
    price_fils: product.priceFils,
    is_active: product.isActive,
    images,
  };

  const { error: saveError } = product.id
    ? await supabase.from("products").update(row).eq("id", product.id)
    : await supabase.from("products").insert({ id: productId, ...row });

  if (saveError) {
    // 23505 = unique violation: another product already uses this slug
    if (saveError.code === "23505") return { error: "Another product already uses this slug." };
    return { error: `Could not save the product: ${saveError.message}` };
  }

  // Stock: save the sizes that have a number, remove the ones left empty
  if (product.stock.length > 0) {
    const { error } = await supabase.from("product_sizes").upsert(
      product.stock.map((s) => ({ product_id: productId, size: s.size, stock: s.stock })),
      { onConflict: "product_id,size" },
    );
    if (error) return { error: `Could not save stock: ${error.message}` };
  }
  const keptSizes = product.stock.map((s) => s.size);
  const removeQuery = supabase.from("product_sizes").delete().eq("product_id", productId);
  const { error: removeError } =
    keptSizes.length > 0
      ? await removeQuery.not("size", "in", `(${keptSizes.join(",")})`)
      : await removeQuery;
  if (removeError) return { error: `Could not update sizes: ${removeError.message}` };

  // Clear the cached shop pages so customers see the change straight away
  updateTag(CATALOG_TAG);
  redirect("/admin/products");
}

/** Hide a product from the shop (or show it again). Products are never deleted, so old orders keep their links. */
export async function setProductActive(productId: string, isActive: boolean) {
  await requireAdmin();
  if (!z.uuid().safeParse(productId).success) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ is_active: isActive })
    .eq("id", productId);
  if (error) throw new Error(`Could not update product: ${error.message}`);

  updateTag(CATALOG_TAG);
}
