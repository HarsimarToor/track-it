/** Instant feedback while an admin page loads. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-20 rounded-2xl bg-panel" />
        ))}
      </div>
      <div className="h-64 rounded-3xl bg-panel" />
    </div>
  );
}
