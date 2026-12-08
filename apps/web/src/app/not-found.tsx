import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <p className="font-display text-6xl font-extrabold text-flame">404</p>
      <h1 className="mt-2 text-xl font-bold">This page doesn&apos;t exist.</h1>
      <Link href="/" className="mt-6 font-semibold underline">
        Back to TRACK IT
      </Link>
    </main>
  );
}
