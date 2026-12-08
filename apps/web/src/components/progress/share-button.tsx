"use client";

import { useState } from "react";

/**
 * Makes the story image on the server and opens the phone's share sheet
 * with it (Instagram Stories, Facebook, WhatsApp…). On a computer, or a
 * browser that can't share files, it downloads the image instead.
 * A website can't open the Instagram Stories editor directly; the phone app can, later.
 */
export function ShareButton() {
  const [showNumbers, setShowNumbers] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function share() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/share-card${showNumbers ? "?numbers=1" : ""}`);
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const file = new File([blob], "track-it-progress.png", { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "My TRACK IT progress" }).catch(() => {});
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        link.click();
        URL.revokeObjectURL(url);
      }
    } catch {
      setError("Couldn't make the image. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border border-edge bg-panel p-5">
      <p className="font-bold">Share your progress</p>
      <p className="text-sm text-soft">A story-sized image with your streak and how close you are to your goal.</p>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} className="size-5 accent-flame" />
        Show my weights on it
      </label>
      <button type="button" onClick={share} disabled={busy} className="mt-3 min-h-12 w-full rounded-full bg-flame font-semibold text-flame-ink disabled:opacity-60">
        {busy ? "Making your image…" : "Share to story"}
      </button>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </section>
  );
}
