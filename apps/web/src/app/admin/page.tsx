import type { Metadata } from "next";
import { listAccounts } from "@/server/services/account.service";

export const metadata: Metadata = { title: "Overview" };

const joined = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeZone: "Asia/Manila" });

export default async function AdminOverviewPage() {
  const accounts = await listAccounts();

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Accounts</h1>
      <p className="mt-2 text-soft">
        Everyone who can sign in. Invites, memberships and payments are added in Phase 1B.
      </p>
      <ul className="mt-6 divide-y divide-edge rounded-3xl border border-edge bg-panel">
        {accounts.map((account) => (
          <li key={account.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
            <span className="min-w-0">
              <span className="block font-semibold">{account.name}</span>
              <span className="block truncate text-sm text-soft">{account.email}</span>
            </span>
            <span className="text-sm text-soft">Joined {joined.format(account.createdAt)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
