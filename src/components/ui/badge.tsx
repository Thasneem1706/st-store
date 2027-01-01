import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide uppercase",
  {
    variants: {
      variant: {
        // Dark text on gold: readable (never gold text on white)
        gold: "bg-gold text-ink",
        dark: "bg-ink text-white",
        soft: "bg-panel text-foreground",
      },
    },
    defaultVariants: { variant: "gold" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
