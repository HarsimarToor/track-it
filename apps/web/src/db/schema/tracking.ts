import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const sex = pgEnum("sex", ["male", "female"]);
export const weighInFrequency = pgEnum("weigh_in_frequency", ["daily", "weekly", "none"]);

/**
 * Body stats and daily targets, filled in during onboarding.
 * Weights are `numeric` (exact decimals), so 73.3 stays 73.3.
 * Drizzle returns numeric columns as text; services convert with Number().
 */
export const profiles = pgTable("profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  sex: sex("sex").notNull(),
  birthYear: integer("birth_year").notNull(),
  heightCm: numeric("height_cm", { precision: 5, scale: 1 }).notNull(),
  goalWeightKg: numeric("goal_weight_kg", { precision: 5, scale: 2 }).notNull(),
  trainingDays: integer("training_days").notNull(),
  /** How often the app asks for a weigh-in: every morning, weekly, or never (no scale). */
  weighInFrequency: weighInFrequency("weigh_in_frequency").notNull().default("daily"),
  kcalTarget: integer("kcal_target").notNull(),
  proteinTargetG: integer("protein_target_g").notNull(),
  waterGoalMl: integer("water_goal_ml").notNull(),
  /** true once the coach set the targets by hand: updating stats no longer overwrites them. */
  targetsByCoach: boolean("targets_by_coach").notNull().default(false),
  /** IANA name, e.g. "Asia/Manila". Decides which day a log belongs to. */
  timezone: text("timezone").notNull().default("Asia/Manila"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One row per glass or bottle; summed per day. */
export const waterLogs = pgTable(
  "water_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    amountMl: integer("amount_ml").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("water_logs_user_date_idx").on(table.userId, table.date)],
);

/** Morning weight: at most one per member per day (logging again replaces it). */
export const weighIns = pgTable(
  "weigh_ins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    weightKg: numeric("weight_kg", { precision: 5, scale: 2 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("weigh_ins_user_date_unique").on(table.userId, table.date)],
);

/**
 * One row per member per day they logged anything. Powers streaks and
 * "active today" in the admin. Written whenever any log is saved.
 */
export const dailyActivity = pgTable(
  "daily_activity",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.date] })],
);
