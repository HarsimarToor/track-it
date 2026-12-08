import { index, numeric, pgEnum, pgTable, text, timestamp, uuid, date } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const foodUnit = pgEnum("food_unit", ["g", "ml", "piece"]);
export const foodSource = pgEnum("food_source", ["builtin", "manual", "scan"]);

/**
 * Foods: built-in ones (userId = null, shared by everyone) and each member's
 * own "My foods". Values are per base amount: 100 g, 100 ml or 1 piece.
 */
export const foods = pgTable(
  "foods",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    unit: foodUnit("unit").notNull(),
    baseAmount: numeric("base_amount", { precision: 7, scale: 2 }).notNull(),
    kcal: numeric("kcal", { precision: 7, scale: 2 }).notNull(),
    proteinG: numeric("protein_g", { precision: 6, scale: 2 }).notNull(),
    /** Pre-filled amount the first time (after that, the last amount used). */
    defaultAmount: numeric("default_amount", { precision: 7, scale: 2 }).notNull(),
    source: foodSource("source").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("foods_user_idx").on(table.userId)],
);

/**
 * What a member ate. Name and totals are COPIED at log time, so fixing a
 * food's numbers later never silently changes last month's totals.
 * Quick adds have no food, amount or unit, just totals.
 */
export const foodLogs = pgTable(
  "food_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    foodId: uuid("food_id").references(() => foods.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    amount: numeric("amount", { precision: 7, scale: 2 }),
    unit: foodUnit("unit"),
    kcal: numeric("kcal", { precision: 7, scale: 2 }).notNull(),
    proteinG: numeric("protein_g", { precision: 6, scale: 2 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("food_logs_user_date_idx").on(table.userId, table.date)],
);

/** One row per label scan, to enforce the daily and per-minute limits. */
export const scans = pgTable(
  "scans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("scans_user_created_idx").on(table.userId, table.createdAt)],
);
