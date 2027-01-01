import type { NextConfig } from "next";

// Images uploaded in the admin area live in Supabase Storage.
// Allow next/image to load them from your project's public bucket only.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Room for admin image uploads (the app allows 4 MB of images per save)
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  images: {
    remotePatterns: supabaseUrl
      ? [new URL(`${supabaseUrl}/storage/v1/object/public/product-images/**`)]
      : [],
  },
  // TEMPORARY: the new /shop and /account pages are built in later
  // steps of the redesign. Until then these send visitors to the old pages.
  async redirects() {
    return [
      { source: "/shop", destination: "/category/sneakers", permanent: false },
      { source: "/shop/:slug", destination: "/category/:slug", permanent: false },
      { source: "/account", destination: "/account/orders", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
