import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-sm font-semibold text-muted-foreground">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">We couldn’t find that page</h1>
      <p className="mt-4 text-muted-foreground">
        The product may no longer be available, or the link may be wrong.
      </p>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-8 h-11 px-5")}>
        Back to the shop
      </Link>
    </div>
  );
}
