"use client";

import { useActionState } from "react";

import { subscribe, type NewsletterState } from "@/actions/newsletter";
import { Button } from "@/components/ui/button";

export function NewsletterForm() {
  const [state, action, pending] = useActionState<NewsletterState, FormData>(subscribe, {});

  if (state.ok) {
    return (
      <p role="status" className="text-sm font-medium text-gold">
        Thank you. You are on the list.
      </p>
    );
  }

  return (
    <form action={action} className="w-full max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "newsletter-error" : undefined}
          className="h-12 flex-1 rounded-full border border-white/20 bg-white/10 px-5 text-sm text-white placeholder:text-white/60 focus-visible:border-gold focus-visible:ring-3 focus-visible:ring-gold/40 focus-visible:outline-none"
        />
        <Button type="submit" variant="gold" size="lg" disabled={pending} className="h-12 px-7">
          {pending ? "Subscribing…" : "Subscribe"}
        </Button>
      </div>
      {state.error && (
        <p id="newsletter-error" role="alert" className="mt-3 text-sm text-[#f3c6c1]">
          {state.error}
        </p>
      )}
    </form>
  );
}
