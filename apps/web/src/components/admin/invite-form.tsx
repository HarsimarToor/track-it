"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { APP } from "@track-it/shared";
import { createInviteAction, type LinkState } from "@/app/admin/actions";
import { CopyLink } from "./copy-link";
import { SubmitButton } from "./submit-button";
import { field } from "./ui";

/** Invite a member: paid (they sent you ₱500) or free. Shows the link to send. */
export function InviteForm() {
  const [state, action] = useActionState<LinkState, FormData>(createInviteAction, {});
  const [plan, setPlan] = useState<"paid" | "free">("paid");

  return (
    <>
      <form action={action} className="space-y-4 rounded-3xl border border-edge bg-panel p-5">
        <label className="block text-sm font-semibold">
          Their email
          <input name="email" type="email" required autoComplete="off" className={field} />
        </label>

        <fieldset>
          <legend className="text-sm font-semibold">Access</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["paid", "free"] as const).map((option) => (
              <label
                key={option}
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 font-semibold ${plan === option ? "border-flame text-chalk" : "border-edge text-soft"}`}
              >
                <input
                  type="radio"
                  name="plan"
                  value={option}
                  checked={plan === option}
                  onChange={() => setPlan(option)}
                  className="sr-only"
                />
                {option === "paid" ? `Paid · ${APP.membershipDays} days` : "Free"}
              </label>
            ))}
          </div>
        </fieldset>

        {plan === "paid" ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-semibold">
              They paid (₱)
              <input name="amountPhp" type="number" inputMode="numeric" min={0} defaultValue={APP.membershipPricePhp} className={field} />
            </label>
            <label className="block text-sm font-semibold">
              By
              <select name="method" defaultValue="gcash" className={field}>
                <option value="gcash">GCash</option>
                <option value="maya">Maya</option>
                <option value="cash">Cash</option>
                <option value="other">Other</option>
              </select>
            </label>
          </div>
        ) : (
          <label className="block text-sm font-semibold">
            Free until (leave empty for no end date)
            <input name="freeUntil" type="date" className={field} />
          </label>
        )}

        {state.error && (
          <p role="alert" className="text-sm font-medium text-red-400">
            {state.error}{" "}
            {state.existingUserId && (
              <Link href={`/admin/members/${state.existingUserId}`} className="underline">
                Open their account
              </Link>
            )}
          </p>
        )}
        <SubmitButton>Make invite link</SubmitButton>
      </form>

      {state.link && <CopyLink link={state.link} note={state.note} />}
    </>
  );
}
