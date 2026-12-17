"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import type { AuthFormState } from "@/actions/auth";

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-invalid:border-destructive";

/**
 * One form for both login and sign-up. useActionState runs the Server
 * Action and gives back its result (an error or a message) to show here.
 */
export function AuthForm({
  mode,
  action,
  next,
}: {
  mode: "login" | "signup";
  action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  next: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />

      {mode === "signup" && (
        <div className="space-y-1">
          <label htmlFor="fullName" className="text-sm font-medium">
            Full name
          </label>
          <input id="fullName" name="fullName" autoComplete="name" required className={inputClass} />
        </div>
      )}

      <div className="space-y-1">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={mode === "signup" ? 8 : undefined}
          required
          aria-describedby={mode === "signup" ? "password-hint" : undefined}
          className={inputClass}
        />
        {mode === "signup" && (
          <p id="password-hint" className="text-xs text-muted-foreground">
            At least 8 characters.
          </p>
        )}
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="rounded-lg bg-accent p-3 text-sm font-medium">
          {state.message}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending} className="h-11 w-full text-base">
        {pending ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
      </Button>
    </form>
  );
}
