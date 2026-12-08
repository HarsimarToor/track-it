/**
 * Shown the instant a tab is tapped, while the server prepares the screen.
 * Next.js prefetches this, so it appears with no delay: the member always
 * sees that their tap worked.
 */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <div className="h-4 w-28 rounded-full bg-panel" />
      <div className="mt-3 h-9 w-48 rounded-xl bg-panel" />
      <div className="mt-6 h-56 rounded-3xl bg-panel" />
      <div className="mt-4 h-40 rounded-3xl bg-panel" />
      <div className="mt-4 h-32 rounded-3xl bg-panel" />
    </div>
  );
}
