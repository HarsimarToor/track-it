"use client";

import { useState } from "react";
import { rateAdvice, type Goal } from "@track-it/shared";
import type { Day } from "@/server/services/tracking.service";
import { LogWeightForm } from "./log-weight-form";

type Props = { weight: Day["weight"]; goal: Goal; goalWeightKg: number; date: string; isToday: boolean };

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/**
 * The weight card follows the member's choice:
 *   daily  → asks each morning
 *   weekly → shows the last weight and when the next one is due, asks when it is
 * (Members without a scale don't see this card; Today leaves it out.)
 */
export function WeighInCard({ weight, goal, goalWeightKg, date, isToday }: Props) {
  const [editing, setEditing] = useState(false);
  // On a past day without a weight, offer the box so it can be filled in.
  const showForm = weight.due || editing || (!isToday && weight.today === null);

  let prompt = "Weigh in each morning, after the toilet and before eating.";
  if (weight.frequency === "weekly") {
    prompt = weight.due
      ? "Weigh-in day. Same time as last week: morning, before eating."
      : weight.daysUntilNext === 1
        ? "Next weigh-in tomorrow."
        : `Next weigh-in in ${weight.daysUntilNext} days.`;
  }

  return (
    <section className="rounded-3xl border border-edge bg-panel p-5">
      <div className="flex items-baseline justify-between">
        <p className="font-bold">{weight.frequency === "weekly" ? "Weekly weigh-in" : "Morning weight"}</p>
        <p className="text-sm text-soft">Goal {goalWeightKg} kg</p>
      </div>

      {weight.last && !showForm && (
        <button type="button" onClick={() => setEditing(true)} className="mt-2 text-left">
          <span className="font-display text-4xl font-extrabold">{weight.last.weightKg}</span>
          <span className="ml-1 text-soft">
            kg {weight.today !== null ? (isToday ? "today" : "this day") : `on ${shortDate(weight.last.date)}`}
          </span>
          <span className="block text-xs text-soft underline">{weight.today !== null ? "Edit" : "Log a new weight"}</span>
        </button>
      )}
      {showForm && <LogWeightForm initial={weight.today} date={date} onSaved={() => setEditing(false)} />}

      <div className="mt-4 border-t border-edge pt-3 text-sm">
        {weight.frequency === "daily" && weight.average !== null && (
          <p>
            <span className="font-semibold">{weight.average.toFixed(1)} kg</span>{" "}
            <span className="text-soft">7-day average</span>
          </p>
        )}
        <p className="mt-1 text-soft">
          {weight.weeklyChange !== null ? rateAdvice(weight.weeklyChange, goal) : null}{" "}
          {weight.weeklyChange === null || weight.frequency === "weekly" ? prompt : null}
          {weight.weeklyChange === null && weight.frequency === "daily" ? " Your weekly trend appears after a week." : null}
        </p>
      </div>
    </section>
  );
}
