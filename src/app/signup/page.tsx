import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { signUp } from "@/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { safeRedirectPath } from "@/lib/auth";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage({ searchParams }: PageProps<"/signup">) {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Create an account</h1>
      <p className="mt-2 text-muted-foreground">You need an account to check out and see your orders.</p>
      <div className="mt-8">
        <Suspense>
          <SignUpContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function SignUpContent({ searchParams }: Pick<PageProps<"/signup">, "searchParams">) {
  const next = safeRedirectPath((await searchParams).next);

  return (
    <>
      <AuthForm mode="signup" action={signUp} next={next} />
      <p className="mt-6 text-center text-sm">
        Already have an account?{" "}
        <Link
          href={`/login?next=${encodeURIComponent(next)}`}
          className="font-semibold underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </>
  );
}
