import type { Metadata } from "next";
import Link from "next/link";
import { formatAmount } from "@track-it/shared";
import { DeleteFoodButton } from "@/components/food/delete-food-button";
import { requireMember } from "@/lib/session";
import { listMyFoods } from "@/server/services/food.service";

export const metadata: Metadata = { title: "My foods" };

/** Foods you added or scanned. Deleting one never changes days you already logged. */
export default async function MyFoodsPage() {
  const { user } = await requireMember();
  const foods = await listMyFoods(user.id);

  return (
    <>
      <Link href="/settings" className="text-sm font-semibold text-soft">
        ← Settings
      </Link>
      <h1 className="font-display mt-3 text-3xl font-extrabold">My foods</h1>
      <p className="mt-2 text-soft">Add new ones from &quot;+ Log food&quot; on Today, by hand or by scanning a label.</p>
      {foods.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-edge bg-panel p-5 text-soft">None yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-edge rounded-3xl border border-edge bg-panel">
          {foods.map((food) => (
            <li key={food.id} className="flex items-center gap-3 px-5 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {food.name}
                  {food.source === "scan" && <span className="ml-2 text-xs text-soft">scanned</span>}
                </span>
                <span className="block text-xs text-soft">
                  {food.kcal} kcal · {food.proteinG} g protein per {formatAmount(food.baseAmount, food.unit)}
                </span>
              </span>
              <DeleteFoodButton id={food.id} name={food.name} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
