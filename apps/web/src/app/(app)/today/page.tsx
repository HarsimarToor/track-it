import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { addDays, LIMITS, remainingText } from "@track-it/shared";
import { CopyYesterdayButton } from "@/components/food/copy-yesterday-button";
import { FoodList } from "@/components/food/food-list";
import { LogFoodSheet } from "@/components/food/log-food-sheet";
import { Ring } from "@/components/ring";
import { WaterCard } from "@/components/today/water-card";
import { WeighInCard } from "@/components/today/weigh-in-card";
import { requireMember } from "@/lib/session";
import { getDay, getProfile, todayFor } from "@/server/services/tracking.service";

export const metadata: Metadata = { title: "Today" };

/**
 * Home: streak, food against targets, water and weight.
 * /today?date=2026-12-09 shows (and logs to) a past day: up to 7 days back,
 * for "I forgot to log yesterday".
 */
export default async function TodayPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { user } = await requireMember();
  const profile = await getProfile(user.id);
  if (!profile) redirect("/onboarding");

  const today = todayFor(profile);
  const earliest = addDays(today, -LIMITS.logBackDays);
  const { date: asked } = await searchParams;
  if (asked !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(asked) || asked > today || asked < earliest)) redirect("/today");
  const date = asked && asked !== today ? asked : today;
  const isToday = date === today;

  const day = await getDay(user.id, profile, date);
  const firstName = user.name.split(" ")[0];
  const heading = isToday
    ? new Intl.DateTimeFormat("en-PH", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" }).format(
        new Date(`${date}T00:00:00Z`),
      )
    : "";
  const dayName =
    date === addDays(today, -1)
      ? "Yesterday"
      : new Intl.DateTimeFormat("en-PH", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" }).format(
          new Date(`${date}T00:00:00Z`),
        );
  const dayLink = (d: string) => (d === today ? "/today" : `/today?date=${d}`);
  const arrow = "flex size-10 items-center justify-center rounded-full border border-edge text-lg";

  return (
    <>
      <header className="flex items-start justify-between gap-3">
        <div>
          {isToday ? (
            <>
              <p className="text-sm font-semibold text-soft">{heading}</p>
              <h1 className="font-display mt-1 text-3xl font-extrabold">Hi, {firstName}.</h1>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-flame">Logging a past day</p>
              <h1 className="font-display mt-1 text-3xl font-extrabold">{dayName}</h1>
            </>
          )}
        </div>
        <p
          className={`rounded-full px-3 py-1.5 text-sm font-bold ${day.streak.current > 0 ? "bg-flame/15 text-flame" : "bg-panel text-soft"}`}
          aria-label={`Streak: ${day.streak.current} days`}
        >
          🔥 {day.streak.current} {day.streak.current === 1 ? "day" : "days"}
        </p>
      </header>

      {/* Step back up to 7 days to fill in what you forgot; forward again to today. */}
      <nav aria-label="Choose day" className="mt-4 flex items-center justify-between gap-2">
        {date > earliest ? (
          <Link href={dayLink(addDays(date, -1))} aria-label="Previous day" className={arrow}>
            ‹
          </Link>
        ) : (
          <span className={`${arrow} opacity-30`} aria-hidden="true">
            ‹
          </span>
        )}
        <span className="text-sm text-soft">{isToday ? "Forgot yesterday? Tap ‹" : `Up to ${LIMITS.logBackDays} days back`}</span>
        {isToday ? (
          <span className={`${arrow} opacity-30`} aria-hidden="true">
            ›
          </span>
        ) : (
          <Link href={dayLink(addDays(date, 1))} aria-label="Next day" className={arrow}>
            ›
          </Link>
        )}
      </nav>

      {isToday && !day.streak.loggedToday && (
        <p className="mt-4 rounded-2xl bg-panel p-4 text-sm text-soft">
          {day.streak.current > 0
            ? "Log anything today to keep your streak going."
            : "Start with a glass of water or your first meal. Every day you log anything counts."}
        </p>
      )}

      <section className="mt-6 rounded-3xl border border-edge bg-panel p-5">
        <div className="flex justify-around">
          <Ring
            progress={day.food.totals.kcal / day.targets.kcal}
            colorClass="text-kcal"
            label={`of ${day.targets.kcal.toLocaleString("en-PH")} kcal`}
            value={day.food.totals.kcal.toLocaleString("en-PH")}
          />
          <Ring
            progress={day.food.totals.proteinG / day.targets.proteinG}
            colorClass="text-protein"
            label={`of ${day.targets.proteinG} g protein`}
            value={`${day.food.totals.proteinG} g`}
          />
        </div>
        <p className="mt-4 text-center font-semibold">{remainingText(day.food.totals, day.targets)}</p>
        <LogFoodSheet date={date} />
        {day.food.entries.length === 0 && day.food.yesterdayCount > 0 && (
          <CopyYesterdayButton from={addDays(date, -1)} to={date} count={day.food.yesterdayCount} />
        )}
        <FoodList entries={day.food.entries} />
      </section>

      <div className="mt-4 space-y-4">
        <WaterCard
          totalMl={day.water.totalMl}
          goalMl={day.targets.waterMl}
          lastEntryId={day.water.entries[0]?.id ?? null}
          entries={day.water.entries.length}
          date={date}
        />
        {day.weight.frequency !== "none" && (
          <WeighInCard weight={day.weight} goal={day.goal} goalWeightKg={day.goalWeightKg} date={date} isToday={isToday} />
        )}
      </div>
    </>
  );
}
