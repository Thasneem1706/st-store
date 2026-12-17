import { z } from "zod";

import { SHOE_SIZES } from "@/lib/catalog-filters";

/**
 * Validation for the admin product form. Everything from a form arrives
 * as text, so numbers are converted and checked here, on the server.
 */

const productFieldsSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(2, "Name is too short.").max(100),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug can only use lowercase letters, numbers and hyphens."),
  categoryId: z.uuid("Choose a category."),
  description: z.string().trim().max(2000),
  // Typed in AED (e.g. 349.00). Stripe's AED minimum is 2.00.
  priceAed: z.coerce.number().min(2, "Price must be at least AED 2.00.").max(100_000),
});

const stockSchema = z.coerce.number().int("Stock must be a whole number.").min(0).max(9999);

export type ProductFormData = {
  id?: string;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  priceFils: number;
  isActive: boolean;
  /** Sizes with a stock number. A size left empty is not sold. */
  stock: { size: number; stock: number }[];
  /** Existing image URLs the admin ticked to remove. */
  removeImages: string[];
};

export function parseProductForm(
  formData: FormData,
): { success: true; data: ProductFormData } | { success: false; error: string } {
  const fields = productFieldsSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    categoryId: formData.get("categoryId"),
    description: formData.get("description") ?? "",
    priceAed: formData.get("priceAed"),
  });
  if (!fields.success) return { success: false, error: fields.error.issues[0].message };

  const stock: ProductFormData["stock"] = [];
  for (const size of SHOE_SIZES) {
    const raw = String(formData.get(`stock_${size}`) ?? "").trim();
    if (raw === "") continue;
    const parsed = stockSchema.safeParse(raw);
    if (!parsed.success) {
      return { success: false, error: `Size ${size}: ${parsed.error.issues[0].message}` };
    }
    stock.push({ size, stock: parsed.data });
  }

  const { priceAed, ...rest } = fields.data;
  return {
    success: true,
    data: {
      ...rest,
      // Convert to whole fils. Math.round fixes 19.99 * 100 = 1998.9999...
      priceFils: Math.round(priceAed * 100),
      isActive: formData.get("isActive") === "on",
      stock,
      removeImages: formData.getAll("removeImages").map(String),
    },
  };
}

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
/**
 * Total upload size per save. Vercel rejects request bodies over 4.5 MB,
 * so we stay below that (next.config.ts allows Server Actions up to 4.5 MB).
 */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

/** Checks uploaded files. Returns an error message, or null if they're all fine. */
export function validateImages(files: Pick<File, "name" | "type" | "size">[]): string | null {
  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return `${file.name}: only JPG, PNG, WebP or AVIF images are allowed.`;
    }
  }
  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total > MAX_UPLOAD_BYTES) return "Images must be 4 MB or less in total per save.";
  return null;
}
