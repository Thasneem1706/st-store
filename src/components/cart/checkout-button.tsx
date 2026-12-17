"use client";

import { useActionState } from "react";

import { createCheckoutSession } from "@/actions/checkout";
import { Button } from "@/components/ui/button";
import type { CheckoutLine } from "@/lib/checkout";

/**
 * The "Pay" button. It sends only size ids and quantities: the server
 * works out the prices itself.
 *
 * Stripe runs in test mode, so a notice above the button tells the
 * customer that no real money is taken and which test card to use.
 */
export function CheckoutButton({ items }: { items: CheckoutLine[] }) {
  const [state, formAction, pending] = useActionState(createCheckoutSession, {});

  return (
    <form action={formAction}>
      <input type="hidden" name="items" value={JSON.stringify(items)} />

      {/* Light yellow box with dark text (never yellow text on white) */}
      <div className="mb-4 rounded-lg bg-primary/15 p-3 text-sm">
        <p className="font-semibold">Test mode: no real money is taken.</p>
        <p className="mt-1">
          Pay with the test card <span className="font-mono whitespace-nowrap">4242 4242 4242 4242</span>,
          any future date and any CVC.
        </p>
      </div>

      <Button type="submit" size="lg" disabled={pending} className="h-12 w-full text-base">
        {pending ? "Starting secure payment…" : "Pay with Stripe"}
      </Button>
      {state.error && (
        <p role="alert" className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">You’ll need to log in to pay.</p>
    </form>
  );
}
