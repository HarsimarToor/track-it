import Link from "next/link";

/** Logged-out screens: one centred column, logo on top. */
export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-10">
      <Link href="/" className="font-display text-xl font-extrabold">
        TRACK <span className="text-flame">IT</span>
      </Link>
      <div className="mt-8">{children}</div>
    </main>
  );
}
