import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  // Already signed in? Straight to the app.
  if (await getCurrentUser()) redirect("/today");
  const { reset } = await searchParams;

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Welcome back</h1>
      <p className="mt-2 text-soft">Sign in to log today.</p>
      {reset && (
        <p role="status" className="mt-4 rounded-xl bg-flame/15 p-3 text-sm font-medium text-flame">
          Password saved. Sign in with your new password.
        </p>
      )}
      <SignInForm />
      <p className="mt-6 text-sm text-soft">
        Forgot your password, or not a member yet? Message Simar and he&apos;ll send you a link.
      </p>
    </>
  );
}
