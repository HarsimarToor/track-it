import type { MembershipStatus } from "@track-it/shared";

const styles: Record<MembershipStatus, string> = {
  active: "bg-emerald-500/15 text-emerald-300",
  grace: "bg-kcal/15 text-kcal",
  expired: "bg-edge text-soft",
  cancelled: "bg-red-500/15 text-red-300",
};

const labels: Record<MembershipStatus, string> = {
  active: "Active",
  grace: "Grace",
  expired: "Expired",
  cancelled: "Revoked",
};

export function StatusBadge({ status }: { status: MembershipStatus }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>{labels[status]}</span>;
}
