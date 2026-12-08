import type { Metadata } from "next";
import { BottomNav } from "@/components/layout/bottom-nav";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Members' screens always show their own, live data.
export const dynamic = "force-dynamic";

/** Every logged-in screen: checks the session first, then the tab bar at the bottom. */
export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireUser();
  return (
    <div className="mx-auto min-h-dvh max-w-md px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-28">
      {children}
      <BottomNav />
    </div>
  );
}
