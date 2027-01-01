import { cn } from "@/lib/utils";

/** The gold small label + Playfair heading used at the top of each section. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  className,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold tracking-[0.25em] text-gold-deep uppercase">{eyebrow}</p>
        )}
        <h2 id={id} className="mt-2 font-heading text-3xl tracking-tight text-balance sm:text-4xl">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}
