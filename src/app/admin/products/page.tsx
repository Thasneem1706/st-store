import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { setProductActive } from "@/actions/admin-products";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatAED } from "@/lib/money";
import { getAdminProducts } from "@/lib/queries/admin";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Products</h1>
        <Link href="/admin/products/new" className={cn(buttonVariants(), "h-10 px-4")}>
          Add product
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <caption className="sr-only">All products, including inactive ones</caption>
          <thead className="border-b text-left text-muted-foreground">
            <tr>
              <th scope="col" className="py-2 font-medium">Product</th>
              <th scope="col" className="py-2 font-medium">Category</th>
              <th scope="col" className="py-2 text-right font-medium">Price</th>
              <th scope="col" className="py-2 text-right font-medium">Stock</th>
              <th scope="col" className="py-2 font-medium">Status</th>
              <th scope="col" className="py-2 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((product) => {
              const totalStock = product.sizes.reduce((sum, s) => sum + s.stock, 0);
              const image = product.images[0];
              return (
                <tr key={product.id} className={product.is_active ? "" : "text-muted-foreground"}>
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                        {image && (
                          <Image
                            src={image}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                            unoptimized={image.endsWith(".svg")}
                          />
                        )}
                      </div>
                      <span className="font-medium">{product.name}</span>
                    </div>
                  </td>
                  <td className="py-3">{product.category.name}</td>
                  <td className="py-3 text-right">{formatAED(product.price_fils)}</td>
                  <td className="py-3 text-right">{totalStock}</td>
                  <td className="py-3">{product.is_active ? "Active" : "Inactive"}</td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 px-3")}
                      >
                        Edit
                      </Link>
                      <form action={setProductActive.bind(null, product.id, !product.is_active)}>
                        <Button type="submit" variant="ghost" size="sm" className="h-8 px-3">
                          {product.is_active ? "Deactivate" : "Activate"}
                        </Button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
