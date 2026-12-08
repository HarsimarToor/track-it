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
      <header className="mb-8 flex items-center justify-between">
        <p className="font-display text-xl font-extrabold">
          TRACK <span className="text-flame">IT</span> <span className="text-soft">admin</span>
        </p>
        <Link href="/today" className="text-sm font-semibold text-soft hover:text-chalk">
          My app →
        </Link>
      </header>
      {children}
    </div>
  );
}
