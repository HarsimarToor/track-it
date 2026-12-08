import { and, desc, eq, ilike, isNull, or } from "drizzle-orm";
import {
  baseAmountFor,
  portion,
  type FoodInput,
  type FoodLogInput,
  type FoodUnit,
  type IsoDate,
} from "@track-it/shared";
import { getDb } from "@/db";
import { foodLogs, foods } from "@/db/schema";
import { markActive } from "./activity.service";

/**
 * Foods and food logs. A member sees the built-in foods plus their own;
 * every log query is filtered by their own userId.
 */

type FoodRow = typeof foods.$inferSelect;

function toFood(row: FoodRow, lastAmount?: number) {
  return {
    id: row.id,
    name: row.name,
    unit: row.unit,
    baseAmount: Number(row.baseAmount),
    kcal: Number(row.kcal),
    proteinG: Number(row.proteinG),
    /** Last time's amount if they've logged it before (two taps for the usual). */
    amount: lastAmount ?? Number(row.defaultAmount),
    mine: row.userId !== null,
    source: row.source,
  };
}

export type Food = ReturnType<typeof toFood>;

/** Built-in + mine, recently used first. `query` filters by name. */
export async function listFoods(userId: string, query = ""): Promise<Food[]> {
  const db = getDb();
  const visible = or(isNull(foods.userId), eq(foods.userId, userId));
  const [rows, recent] = await Promise.all([
    db
      .select()
      .from(foods)
      .where(query ? and(visible, ilike(foods.name, `%${query.replace(/[%_\\]/g, "")}%`)) : visible)
      .orderBy(foods.name)
      .limit(100),
    db
      .select({ foodId: foodLogs.foodId, amount: foodLogs.amount })
      .from(foodLogs)
      .where(eq(foodLogs.userId, userId))
      .orderBy(desc(foodLogs.createdAt))
      .limit(300),
  ]);

  // Most recent amount per food, and the order they were last used in.
  const lastAmount = new Map<string, number>();
  for (const log of recent) {
    if (log.foodId && log.amount && !lastAmount.has(log.foodId)) lastAmount.set(log.foodId, Number(log.amount));
  }
  const recency = [...lastAmount.keys()];
  const rank = (id: string) => {
    const i = recency.indexOf(id);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };

  return rows
    .map((row) => toFood(row, lastAmount.get(row.id)))
    .sort((a, b) => rank(a.id) - rank(b.id) || Number(b.mine) - Number(a.mine) || a.name.localeCompare(b.name));
}

export async function createFood(userId: string, input: FoodInput) {
  const [row] = await getDb()
    .insert(foods)
    .values({
      userId,
      name: input.name,
      unit: input.unit,
      baseAmount: String(baseAmountFor(input.unit)),
      kcal: String(input.kcal),
      proteinG: String(input.proteinG),
      defaultAmount: String(input.defaultAmount),
      source: input.source,
    })
    .returning();
  return toFood(row!);
}

/** Only your own foods can be deleted. Past logs keep their copied numbers. */
export async function deleteFood(userId: string, id: string) {
  const deleted = await getDb()
    .delete(foods)
    .where(and(eq(foods.id, id), eq(foods.userId, userId)))
    .returning({ id: foods.id });
  return deleted.length > 0;
}

export async function listMyFoods(userId: string) {
  const rows = await getDb().select().from(foods).where(eq(foods.userId, userId)).orderBy(foods.name);
  return rows.map((row) => toFood(row));
}

/** Logs a saved food × amount, or a quick add with just totals. null = food not found. */
export async function logFood(userId: string, date: IsoDate, input: FoodLogInput) {
  const db = getDb();
  let values: typeof foodLogs.$inferInsert;

  if ("foodId" in input) {
    const [row] = await db
      .select()
      .from(foods)
      .where(and(eq(foods.id, input.foodId), or(isNull(foods.userId), eq(foods.userId, userId))));
    if (!row) return null;
    const food = toFood(row);
    const totals = portion(food, input.amount);
    values = {
      userId,
      date,
      foodId: food.id,
      name: food.name,
      amount: String(input.amount),
      unit: food.unit,
      kcal: String(totals.kcal),
      proteinG: String(totals.proteinG),
    };
  } else {
    values = { userId, date, name: input.name, kcal: String(input.kcal), proteinG: String(input.proteinG) };
  }

  return db.transaction(async (tx) => {
    const [log] = await tx.insert(foodLogs).values(values).returning({ id: foodLogs.id });
    await markActive(tx, userId, date);
    return log;
  });
}

export async function deleteFoodLog(userId: string, id: string) {
  const deleted = await getDb()
    .delete(foodLogs)
    .where(and(eq(foodLogs.id, id), eq(foodLogs.userId, userId)))
    .returning({ id: foodLogs.id });
  return deleted.length > 0;
}

/** "Copy yesterday": repeats every food from one day on another. Returns how many. */
export async function copyDay(userId: string, from: IsoDate, to: IsoDate) {
  const db = getDb();
  const source = await db
    .select()
    .from(foodLogs)
    .where(and(eq(foodLogs.userId, userId), eq(foodLogs.date, from)));
  if (source.length === 0) return 0;

  await db.transaction(async (tx) => {
    await tx.insert(foodLogs).values(
      source.map((log) => ({
        userId,
        date: to,
        foodId: log.foodId,
        name: log.name,
        amount: log.amount,
        unit: log.unit,
        kcal: log.kcal,
        proteinG: log.proteinG,
      })),
    );
    await markActive(tx, userId, to);
  });
  return source.length;
}

/** One day's food: each entry and the totals. */
export async function listFoodLogs(userId: string, date: IsoDate) {
  const rows = await getDb()
    .select()
    .from(foodLogs)
    .where(and(eq(foodLogs.userId, userId), eq(foodLogs.date, date)))
    .orderBy(foodLogs.createdAt);

  const entries = rows.map((row) => ({
    id: row.id,
    name: row.name,
    amount: row.amount === null ? null : Number(row.amount),
    unit: row.unit as FoodUnit | null,
    kcal: Math.round(Number(row.kcal)),
    proteinG: Number(row.proteinG),
  }));
  return {
    entries,
    totals: {
      kcal: entries.reduce((sum, e) => sum + e.kcal, 0),
      proteinG: Math.round(entries.reduce((sum, e) => sum + e.proteinG, 0)),
    },
  };
}
