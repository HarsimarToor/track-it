"use client";

import { useState, useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * Shows a link with Copy and (on phones) Share buttons. Share opens the
 * phone's share sheet, so you can send it on Messenger in two taps.
 */
export function CopyLink({ link, note }: { link: string; note?: string }) {
  const [copied, setCopied] = useState(false);
  // false on the server, true on phones that can share: no hydration mismatch.
  const canShare = useSyncExternalStore(
    noop,
    () => "share" in navigator,
    () => false,
  );

  return (
    <div className="mt-4 rounded-2xl border border-flame/40 bg-flame/10 p-4">
      <p className="text-sm font-semibold text-flame">Link ready</p>
      <p className="mt-2 rounded-xl bg-night p-3 font-mono text-xs break-all">{link}</p>
      {note && <p className="mt-2 text-sm text-soft">{note}</p>}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(link);
            setCopied(true);
          }}
          className="min-h-11 flex-1 rounded-full bg-flame px-4 text-sm font-semibold text-flame-ink"
        >
          {copied ? "Copied ✓" : "Copy link"}
        </button>
        {canShare && (
          <button
            type="button"
            onClick={() => navigator.share({ title: "TRACK IT", url: link }).catch(() => {})}
            className="min-h-11 flex-1 rounded-full border-2 border-edge px-4 text-sm font-semibold"
          >
            Share
          </button>
        )}
      </div>
    </div>
  );
}
