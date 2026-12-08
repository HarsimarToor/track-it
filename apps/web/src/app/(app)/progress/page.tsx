import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { addDays } from "@track-it/shared";
import { LineChart } from "@/components/charts/line-chart";
import { TargetBars } from "@/components/charts/target-bars";
import { ShareButton } from "@/components/progress/share-button";
import { requireMember } from "@/lib/session";
import { getDailyTotals, getLiftTrends, getStreak, getWeightHistory } from "@/server/services/progress.service";
import { getProfile, todayFor } from "@/server/services/tracking.service";

export const metadata: Metadata = { title: "Progress" };

const card = "rounded-3xl border border-edge bg-panel p-5";

export default async function ProgressPage() {
  const { user } = await requireMember();
  const profile = await getProfile(user.id);
  if (!profile) redirect("/onboarding");
  const today = todayFor(profile);

  const [weight, days, lifts, streak] = await Promise.all([
    getWeightHistory(user.id, addDays(today, -89), today),
    getDailyTotals(user.id, addDays(today, -13), today),
    getLiftTrends(user.id, addDays(today, -89), today),
    getStreak(user.id, today),
  ]);

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Progress</h1>

      <dl className="mt-6 grid grid-cols-3 gap-3">
        {[
          { label: "Streak", value: `🔥 ${streak.current}` },
          { label: "Best", value: streak.longest },
          { label: "Days logged", value: streak.totalDays },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-edge bg-panel p-4">
            <dt className="text-xs text-soft">{stat.label}</dt>
            <dd className="font-display mt-1 text-2xl font-extrabold">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 space-y-4">
        {profile.weighInFrequency !== "none" && (
          <section className={card}>
            <p className="font-bold">Weight, last 90 days</p>
            <p className="mb-3 text-sm text-soft">Dots are weigh-ins; the line is your 7-day average.</p>
            <LineChart
              points={weight.map((w) => ({ date: w.date, value: w.weightKg }))}
              trend={weight.map((w) => ({ date: w.date, value: w.average }))}
              target={Number(profile.goalWeightKg)}
              unit="kg"
              colorClass="text-flame"
            />
          </section>
        )}

        <section className={card}>
          <p className="mb-3 font-bold">Calories, last 14 days</p>
          <TargetBars days={days.map((d) => ({ date: d.date, value: d.kcal }))} target={profile.kcalTarget} unit="kcal" colorClass="text-kcal" />
        </section>

        <section className={card}>
          <p className="mb-3 font-bold">Protein, last 14 days</p>
          <TargetBars days={days.map((d) => ({ date: d.date, value: d.proteinG }))} target={profile.proteinTargetG} unit="g" colorClass="text-protein" />
        </section>

        {lifts.length > 0 && (
          <section className={card}>
            <p className="font-bold">Strength</p>
            <p className="mb-3 text-sm text-soft">Your most-trained lifts: estimated 1-rep max per session.</p>
            <div className="space-y-5">
              {lifts.map((lift) => (
                <div key={lift.exerciseId}>
                  <p className="text-sm font-semibold">{lift.name}</p>
                  <LineChart points={lift.points} unit="kg" colorClass="text-protein" height={100} />
                </div>
              ))}
            </div>
          </section>
        )}

        <ShareButton />
      </div>
    </>
  );
}
