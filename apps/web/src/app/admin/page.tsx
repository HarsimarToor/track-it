import type { Metadata } from "next";
import Link from "next/link";
import { card } from "@/components/admin/ui";
import { Notice } from "@/components/admin/notice";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/submit-button";
import { formatDate } from "@/lib/dates";
import { listPendingInvites } from "@/server/services/invite.service";
import { getOverview } from "@/server/services/membership.service";
import { cancelInviteAction } from "./actions";

export const metadata: Metadata = { title: "Members" };

export default async function AdminHomePage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const [overview, pending] = await Promise.all([getOverview(), listPendingInvites()]);

  const stats = [
    { label: "Paid, active", value: overview.activePaid },
    { label: "Free", value: overview.activeFree },
    { label: "Logged today", value: overview.activeToday },
    { label: "Ending in 7 days", value: overview.expiringSoon.length },
    { label: "Earned this month", value: `₱${overview.revenueThisMonth.toLocaleString("en-PH")}` },
  ];

  return (
    <>
      <Notice code={notice} />

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-edge bg-panel p-4">
            <dt className="text-xs text-soft">{stat.label}</dt>
            <dd className="font-display mt-1 text-2xl font-extrabold">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {overview.expiringSoon.length > 0 && (
        <section className={`mt-6 ${card}`}>
          <h2 className="font-bold">Ending soon</h2>
          <p className="text-sm text-soft">A good time to remind them to renew.</p>
          <ul className="mt-3 divide-y divide-edge">
            {overview.expiringSoon.map((m) => (
              <li key={m.id}>
                <Link href={`/admin/members/${m.id}`} className="flex justify-between gap-3 py-3">
                  <span className="font-semibold">{m.name}</span>
                  <span className="text-sm text-soft">{m.endsAt && formatDate(m.endsAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {pending.length > 0 && (
        <section className={`mt-6 ${card}`}>
          <h2 className="font-bold">Invites not used yet</h2>
          <p className="text-sm text-soft">To send a link again, invite the same email: the old link stops working.</p>
          <ul className="mt-3 divide-y divide-edge">
            {pending.map((invite) => (
              <li key={invite.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{invite.email}</span>
                  <span className="block text-sm text-soft">
                    {invite.plan === "paid" ? "Paid" : "Free"} · link expires {formatDate(invite.expiresAt)}
                  </span>
                </span>
                <form action={cancelInviteAction}>
                  <input type="hidden" name="id" value={invite.id} />
                  <SubmitButton variant="plain" question={`Cancel the invite for ${invite.email}?`}>
                    Cancel
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6">
        <h1 className="font-display text-2xl font-extrabold">Members</h1>
        {overview.members.length === 0 ? (
          <p className={`mt-3 ${card} text-soft`}>
            No members yet. Tap <span className="font-semibold text-chalk">+ Invite</span> to add your first one.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-edge rounded-3xl border border-edge bg-panel">
            {overview.members.map((m) => (
              <li key={m.id}>
                <Link href={`/admin/members/${m.id}`} className="flex items-center justify-between gap-3 px-5 py-4">
                  <span className="min-w-0">
                    <span className="block font-semibold">{m.name}</span>
                    <span className="block truncate text-sm text-soft">
                      {m.plan === "free" ? "Free" : "Paid"}
                      {m.endsAt ? ` · until ${formatDate(m.endsAt)}` : m.plan === "free" ? " · no end date" : ""}
                    </span>
                  </span>
                  <StatusBadge status={m.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
