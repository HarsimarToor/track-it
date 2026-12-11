import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { APP } from "@track-it/shared";
import { Notice } from "@/components/admin/notice";
import { ResetLinkButton } from "@/components/admin/reset-link-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/submit-button";
import { card, field } from "@/components/admin/ui";
import { formatDate, formatDateTime } from "@/lib/dates";
import { getCoachView } from "@/server/services/coach.service";
import { getMemberDetail } from "@/server/services/membership.service";
import {
  addNoteAction,
  deleteMemberAction,
  deleteNoteAction,
  makeFreeAction,
  recordPaymentAction,
  resetTargetsAction,
  setRevokedAction,
  setTargetsAction,
} from "../../actions";

export const metadata: Metadata = { title: "Member" };

const methodLabel: Record<string, string> = { gcash: "GCash", maya: "Maya", cash: "Cash", other: "Other" };

export default async function MemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const { notice } = await searchParams;
  const detail = await getMemberDetail(id);
  if (!detail) notFound();
  const { user, membership, status, payments, isAdmin } = detail;
  const coach = isAdmin ? null : await getCoachView(user.id);
  const dayLabel = (iso: string) =>
    new Intl.DateTimeFormat("en-PH", { weekday: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

  return (
    <>
      <Link href="/admin" className="text-sm font-semibold text-soft hover:text-chalk">
        ← Members
      </Link>
      <div className="mt-3 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-extrabold">{user.name}</h1>
        {!isAdmin && <StatusBadge status={status} />}
      </div>
      <Notice code={notice} />

      <section className={card}>
        <p className="break-all text-soft">{user.email}</p>
        <p className="mt-1 text-sm text-soft">Joined {formatDate(user.createdAt)}</p>
        {isAdmin ? (
          <p className="mt-3 font-semibold">This is you: admin, full access.</p>
        ) : (
          <p className="mt-3 font-semibold">
            {membership?.plan === "free" ? "Free" : "Paid"}
            {membership?.endsAt ? ` · until ${formatDate(membership.endsAt)}` : membership ? " · no end date" : " · no membership"}
          </p>
        )}
      </section>

      {!isAdmin && (
        <>
          <section className={`mt-4 ${card}`}>
            <h2 className="font-bold">Coach view</h2>
            {!coach ? (
              <p className="mt-2 text-sm text-soft">They haven&apos;t finished onboarding yet.</p>
            ) : (
              <>
                <p className="mt-1 text-sm text-soft">
                  Targets: {coach.profile.kcalTarget.toLocaleString("en-PH")} kcal · {coach.profile.proteinTargetG} g protein ·{" "}
                  {(coach.profile.waterGoalMl / 1000).toFixed(1)} L · goal {Number(coach.profile.goalWeightKg)} kg · weighs in{" "}
                  {{ daily: "daily", weekly: "weekly", none: "never (no scale)" }[coach.profile.weighInFrequency]}
                </p>
                <p className="mt-1 text-sm text-soft">
                  Streak 🔥 {coach.streak.current} (best {coach.streak.longest}) · {coach.streak.totalDays} days logged
                </p>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[480px] text-sm">
                    <thead className="text-left text-xs text-soft">
                      <tr>
                        <th className="py-1 font-semibold">Day</th>
                        <th className="font-semibold">kcal</th>
                        <th className="font-semibold">Protein</th>
                        <th className="font-semibold">Water</th>
                        <th className="font-semibold">Weight</th>
                        <th className="font-semibold">Sets</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-edge">
                      {coach.days.map((d) => {
                        const kcalOk = d.kcal >= coach.profile.kcalTarget * 0.9;
                        const proteinOk = d.proteinG >= coach.profile.proteinTargetG * 0.9;
                        return (
                          <tr key={d.date}>
                            <td className="py-1.5">{d.date === coach.today ? "Today" : dayLabel(d.date)}</td>
                            <td className={d.kcal === 0 ? "text-soft" : kcalOk ? "text-emerald-300" : ""}>{d.kcal || "–"}</td>
                            <td className={d.proteinG === 0 ? "text-soft" : proteinOk ? "text-emerald-300" : ""}>
                              {d.proteinG ? `${d.proteinG} g` : "–"}
                            </td>
                            <td className={d.waterMl ? "" : "text-soft"}>{d.waterMl ? `${(d.waterMl / 1000).toFixed(1)} L` : "–"}</td>
                            <td className={d.weightKg ? "" : "text-soft"}>{d.weightKg ?? "–"}</td>
                            <td className={d.sets ? "" : "text-soft"}>{d.sets || "–"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-soft">Green = within 10% of their target.</p>

                <form action={setTargetsAction} className="mt-4 rounded-2xl bg-night p-4">
                  <input type="hidden" name="userId" value={user.id} />
                  <p className="text-sm font-semibold">
                    Their targets{" "}
                    <span className="font-normal text-soft">
                      {coach.profile.targetsByCoach ? "(set by you)" : "(from the formula)"}
                    </span>
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <label className="text-xs font-semibold text-soft">
                      kcal
                      <input name="kcal" type="number" inputMode="numeric" defaultValue={coach.profile.kcalTarget} className={field} />
                    </label>
                    <label className="text-xs font-semibold text-soft">
                      Protein (g)
                      <input name="proteinG" type="number" inputMode="numeric" defaultValue={coach.profile.proteinTargetG} className={field} />
                    </label>
                    <label className="text-xs font-semibold text-soft">
                      Water (ml)
                      <input name="waterMl" type="number" inputMode="numeric" defaultValue={coach.profile.waterGoalMl} className={field} />
                    </label>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <SubmitButton question={`Set ${user.name}'s targets to these numbers?`}>Save targets</SubmitButton>
                    {coach.profile.targetsByCoach && (
                      <SubmitButton variant="plain" formAction={resetTargetsAction} question="Recalculate from their stats with the formula?">
                        Use the formula again
                      </SubmitButton>
                    )}
                  </div>
                </form>
                {coach.workouts.length > 0 && (
                  <ul className="mt-3 space-y-1 text-sm">
                    {coach.workouts.map((w) => (
                      <li key={w.id}>
                        <span className="font-semibold">{dayLabel(w.date)}</span>{" "}
                        <span className="text-soft">
                          {w.setCount} sets · {w.exercises.join(", ") || "no sets"}
                          {w.notes ? ` · "${w.notes}"` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>

          <section className={`mt-4 ${card}`}>
            <h2 className="font-bold">Coach notes</h2>
            <p className="text-sm text-soft">Only you see these.</p>
            <form action={addNoteAction} className="mt-3 space-y-2">
              <input type="hidden" name="userId" value={user.id} />
              <textarea name="body" rows={3} maxLength={2000} required className={`${field} py-2`} placeholder="e.g. Raise kcal by 200 from next week." />
              <SubmitButton>Save note</SubmitButton>
            </form>
            {coach && coach.notes.length > 0 && (
              <ul className="mt-4 divide-y divide-edge">
                {coach.notes.map((note) => (
                  <li key={note.id} className="flex items-start gap-3 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm whitespace-pre-line">{note.body}</span>
                      <span className="block text-xs text-soft">{formatDateTime(note.createdAt)}</span>
                    </span>
                    <form action={deleteNoteAction}>
                      <input type="hidden" name="userId" value={user.id} />
                      <input type="hidden" name="noteId" value={note.id} />
                      <SubmitButton variant="plain" question="Delete this note?">
                        Delete
                      </SubmitButton>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`mt-4 ${card}`}>
            <h2 className="font-bold">Record a payment</h2>
            <p className="mb-3 text-sm text-soft">
              Adds {APP.membershipDays} days from their end date (or today, if it has passed). Also turns revoked
              access back on.
            </p>
            <form action={recordPaymentAction} className="grid gap-3 sm:grid-cols-3">
              <input type="hidden" name="userId" value={user.id} />
              <label className="block text-sm font-semibold">
                Amount (₱)
                <input name="amountPhp" type="number" inputMode="numeric" min={1} defaultValue={APP.membershipPricePhp} className={field} />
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
              <label className="block text-sm font-semibold">
                Reference (optional)
                <input name="reference" maxLength={60} className={field} />
              </label>
              <div className="sm:col-span-3">
                <SubmitButton question={`Record this payment and add ${APP.membershipDays} days for ${user.name}?`}>
                  Save payment
                </SubmitButton>
              </div>
            </form>
          </section>

          <section className={`mt-4 ${card}`}>
            <h2 className="font-bold">Give free access</h2>
            <form action={makeFreeAction} className="mt-3 flex flex-wrap items-end gap-3">
              <input type="hidden" name="userId" value={user.id} />
              <label className="block flex-1 text-sm font-semibold">
                Free until (empty = no end date)
                <input name="freeUntil" type="date" className={field} />
              </label>
              <SubmitButton variant="plain" question={`Make ${user.name}'s access free?`}>
                Make free
              </SubmitButton>
            </form>
          </section>

          <section className={`mt-4 ${card} space-y-4`}>
            <h2 className="font-bold">Login and access</h2>
            <ResetLinkButton userId={user.id} />
            <form action={setRevokedAction}>
              <input type="hidden" name="userId" value={user.id} />
              <input type="hidden" name="revoke" value={status === "cancelled" ? "0" : "1"} />
              {status === "cancelled" ? (
                <SubmitButton variant="plain">Restore access</SubmitButton>
              ) : (
                <SubmitButton variant="danger" question={`Revoke ${user.name}'s access now? Their data is kept.`}>
                  Revoke access
                </SubmitButton>
              )}
            </form>
          </section>

          <section className={`mt-4 ${card}`}>
            <h2 className="font-bold">Payments</h2>
            {payments.length === 0 ? (
              <p className="mt-2 text-sm text-soft">None yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-edge">
                {payments.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3 py-3 text-sm">
                    <span>
                      <span className="font-semibold">₱{p.amountPhp.toLocaleString("en-PH")}</span> ·{" "}
                      {methodLabel[p.method] ?? p.method}
                      {p.reference && <span className="text-soft"> · {p.reference}</span>}
                    </span>
                    <span className="text-soft">{formatDateTime(p.paidAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-4 rounded-3xl border border-red-400/40 bg-panel p-5">
            <h2 className="font-bold text-red-300">Delete member</h2>
            <p className="mt-1 text-sm text-soft">
              Deletes their account and everything they logged, payments and your notes included. For when they ask
              you to, or a test account. Can&apos;t be undone.
            </p>
            <form action={deleteMemberAction} className="mt-3 flex flex-wrap items-end gap-2">
              <input type="hidden" name="userId" value={user.id} />
              <label className="block flex-1 text-sm font-semibold">
                Type DELETE
                <input name="confirm" autoComplete="off" className={field} />
              </label>
              <SubmitButton variant="danger" question={`Delete ${user.name} and all their data for good?`}>
                Delete
              </SubmitButton>
            </form>
          </section>
        </>
      )}
    </>
  );
}
