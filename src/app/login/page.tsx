import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { logIn } from "@/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { safeRedirectPath } from "@/lib/auth";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Log in</h1>
      <p className="mt-2 text-muted-foreground">Welcome back to ST.</p>
      <div className="mt-8">
        <Suspense>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginContent({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const next = safeRedirectPath((await searchParams).next);

  return (
    <>
      <AuthForm mode="login" action={logIn} next={next} />
      <p className="mt-6 text-center text-sm">
        New to ST?{" "}
        <Link
          href={`/signup?next=${encodeURIComponent(next)}`}
          className="font-semibold underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
