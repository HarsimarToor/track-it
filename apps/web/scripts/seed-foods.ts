/**
 * Adds the built-in foods and exercises everyone can use. Safe to run again: foods that
 * already exist (same name) are skipped, and nothing is ever changed.
 * Run with: pnpm db:seed
 *
 * Values are typical (USDA-style) averages per 100 g / 100 ml / 1 piece.
 * Members can always add their own version from a label scan.
 */
import { and, eq, isNull } from "drizzle-orm";
import { closeDb, getDb } from "@/db";
import { DEFAULT_EXERCISES } from "@track-it/shared";
import { exercises, foods } from "@/db/schema";

type Seed = [name: string, unit: "g" | "ml" | "piece", kcal: number, proteinG: number, defaultAmount: number];

const BUILT_IN: Seed[] = [
  ["Rice, white, cooked", "g", 130, 2.7, 200],
  ["Rice, brown, cooked", "g", 123, 2.7, 200],
  ["Egg, whole (large)", "piece", 72, 6.3, 2],
  ["Egg white (large)", "piece", 17, 3.6, 3],
  ["Chicken breast, cooked", "g", 165, 31, 150],
  ["Chicken thigh, cooked, no skin", "g", 209, 26, 150],
  ["Pork, lean, cooked", "g", 242, 27, 120],
  ["Beef, lean ground, cooked", "g", 250, 26, 120],
  ["Tilapia, cooked", "g", 128, 26, 150],
  ["Tuna, canned in water, drained", "g", 116, 26, 100],
  ["Sardines in tomato sauce", "g", 185, 21, 100],
  ["Tofu, firm", "g", 144, 17, 100],
  ["Milk, whole", "ml", 61, 3.2, 250],
  ["Milk, skim", "ml", 34, 3.4, 250],
  ["Greek yogurt, plain, nonfat", "g", 59, 10, 170],
  ["Whey protein (1 scoop)", "piece", 120, 24, 1],
  ["Oats, rolled, dry", "g", 379, 13, 50],
  ["Bread, white (1 slice)", "piece", 75, 2.6, 2],
  ["Pandesal (1 piece)", "piece", 85, 2.7, 3],
  ["Sweet potato (kamote), boiled", "g", 76, 1.4, 150],
  ["Potato, boiled", "g", 87, 1.9, 150],
  ["Banana (medium)", "piece", 105, 1.3, 1],
  ["Apple (medium)", "piece", 95, 0.5, 1],
  ["Mango, ripe", "g", 60, 0.8, 150],
  ["Peanut butter", "g", 588, 25, 32],
  ["Peanuts, roasted", "g", 585, 24, 30],
  ["Cooking oil (1 tbsp)", "piece", 120, 0, 1],
  ["Cheddar cheese", "g", 403, 25, 30],
  ["Mixed vegetables, cooked", "g", 65, 2.9, 100],
  ["Monggo (mung beans), cooked", "g", 105, 7, 150],
];

async function main() {
  const db = getDb();
  let added = 0;
  for (const [name, unit, kcal, proteinG, defaultAmount] of BUILT_IN) {
    const [existing] = await db
      .select({ id: foods.id })
      .from(foods)
      .where(and(isNull(foods.userId), eq(foods.name, name)));
    if (existing) continue;
    await db.insert(foods).values({
      userId: null,
      name,
      unit,
      baseAmount: unit === "piece" ? "1" : "100",
      kcal: String(kcal),
      proteinG: String(proteinG),
      defaultAmount: String(defaultAmount),
      source: "builtin",
    });
    added++;
  }
  console.log(`✓ ${added} built-in foods added (${BUILT_IN.length - added} were already there)`);

  let addedExercises = 0;
  for (const [name, muscleGroup] of DEFAULT_EXERCISES) {
    const [existing] = await db
      .select({ id: exercises.id })
      .from(exercises)
      .where(and(isNull(exercises.userId), eq(exercises.name, name)));
    if (existing) continue;
    await db.insert(exercises).values({ userId: null, name, muscleGroup });
    addedExercises++;
  }
  console.log(`✓ ${addedExercises} built-in exercises added (${DEFAULT_EXERCISES.length - addedExercises} were already there)`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
