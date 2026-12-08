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
import { getMemberDetail } from "@/server/services/membership.service";
import { makeFreeAction, recordPaymentAction, setRevokedAction } from "../../actions";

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
        </>
      )}
    </>
  );
}
