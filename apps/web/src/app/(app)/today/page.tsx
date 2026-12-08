import type { Metadata } from "next";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Today" };

export default async function TodayPage() {
  const { user } = await requireMember();
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <p className="text-sm font-semibold text-soft">Today</p>
      <h1 className="font-display mt-1 text-3xl font-extrabold">Hi, {firstName}.</h1>
      <div className="mt-8 rounded-3xl border border-edge bg-panel p-6">
        <p className="font-bold">You&apos;re in.</p>
        <p className="mt-2 text-soft">
          Logging food, water, weight and workouts arrives in the next phases. This screen will be your daily
          home.
        </p>
      </div>
    </>
  );
}
