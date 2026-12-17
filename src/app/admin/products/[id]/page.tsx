import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/admin/product-form";
import { getAdminProduct } from "@/lib/queries/admin";
import { getCategories } from "@/lib/queries/catalog";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const [product, categories] = await Promise.all([getAdminProduct(id), getCategories()]);
  if (!product) notFound();

  return (
    <div>
      <Link href="/admin/products" className="text-sm underline underline-offset-4">
        ← All products
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">Edit {product.name}</h1>
      <div className="mt-6">
        <ProductForm product={product} categories={categories} />
      </div>
    </div>
  );
}
