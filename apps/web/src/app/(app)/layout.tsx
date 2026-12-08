import type { Metadata } from "next";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MembershipBanner } from "@/components/layout/membership-banner";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Members' screens always show their own, live data.
export const dynamic = "force-dynamic";

/**
 * Every member screen: signed in AND membership active (or in grace),
 * otherwise /sign-in or /renew. Then a reminder banner if it's ending, and
 * the tab bar at the bottom.
 */
export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { membership, status } = await requireMember();
  return (
    <div className="mx-auto min-h-dvh max-w-md px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-28">
      <MembershipBanner membership={membership} status={status} />
      {children}
      <BottomNav />
    </div>
  );
}
