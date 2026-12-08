import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Every page under /admin checks that it's you before anything else runs. */
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin();
  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-16">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin" className="font-display text-xl font-extrabold">
          TRACK <span className="text-flame">IT</span> <span className="text-soft">admin</span>
        </Link>
        <nav className="flex items-center gap-2 text-sm font-semibold">
          <Link href="/admin/invite" className="inline-flex min-h-10 items-center rounded-full bg-flame px-4 text-flame-ink">
            + Invite
          </Link>
          <Link href="/today" className="inline-flex min-h-10 items-center rounded-full border border-edge px-4 text-soft">
            My app
          </Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
