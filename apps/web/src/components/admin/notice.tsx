const notices: Record<string, { text: string; bad?: boolean }> = {
  paid: { text: "Payment saved. 30 days added." },
  free: { text: "Free access saved." },
  revoked: { text: "Access revoked. It takes effect on their next tap." },
  restored: { text: "Access restored." },
  invite_cancelled: { text: "Invite cancelled. The link no longer works." },
  bad_payment: { text: "Check the amount and method. Nothing was saved.", bad: true },
  bad_date: { text: "Check the date. Nothing was saved.", bad: true },
  note_saved: { text: "Note saved." },
  note_deleted: { text: "Note deleted." },
  bad_note: { text: "Write something first.", bad: true },
};

/** One-line message after an action, from ?notice=… in the URL. */
export function Notice({ code }: { code?: string }) {
  const notice = code ? notices[code] : undefined;
  if (!notice) return null;
  return (
    <p
      role="status"
      className={`mb-6 rounded-2xl p-4 text-sm font-medium ${notice.bad ? "bg-red-500/15 text-red-300" : "bg-emerald-500/15 text-emerald-300"}`}
    >
      {notice.text}
    </p>
  );
}
