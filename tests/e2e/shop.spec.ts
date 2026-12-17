import { expect, test } from "@playwright/test";

/**
 * One end-to-end check of the main shopping path on a phone-sized screen:
 * home → category → product → choose a size → add to cart → cart page.
 * Needs a Supabase project with seed.sql loaded (see SETUP.md).
 */
test.skip(
  !process.env.NEXT_PUBLIC_SUPABASE_URL,
  "Supabase is not configured in .env.local",
);

test("a shopper can add a pair of shoes to the cart", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Demo store: payments are in test mode")).toBeVisible();

  // Open the Boots category from the home page tiles
  await page.getByRole("link", { name: "Boots" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Boots" })).toBeVisible();

  // Open the first product
  await page.locator("main ul li a").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Pick the first size that is in stock, then add to cart
  await page.locator('input[name="size"]:not([disabled])').first().check({ force: true });
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("status")).toContainText("to your cart");

  // The cart page shows the item and the checkout button
  await page.getByRole("link", { name: "View cart" }).click();
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Pay with Stripe" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Cart, 1 item/ })).toBeVisible();
});
