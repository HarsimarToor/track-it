type Day = { date: string; value: number };

/**
 * One bar per day against a target line, e.g. calories for the last 14 days.
 * Bars at or above the target are full colour; below it, dimmed.
 */
export function TargetBars({ days, target, colorClass, unit }: { days: Day[]; target: number; colorClass: string; unit: string }) {
  const max = Math.max(target * 1.2, ...days.map((d) => d.value));
  const H = 110;
  const bar = 320 / days.length;
  const y = (v: number) => H - (v / max) * H;
  const hit = days.filter((d) => d.value >= target * 0.9 && d.value > 0).length;

  return (
    <>
      <svg viewBox={`0 0 320 ${H + 14}`} className="w-full" role="img" aria-label={`${hit} of ${days.length} days on target`}>
        {days.map((d, i) => (
          <rect
            key={d.date}
            x={i * bar + 2}
            y={y(d.value)}
            width={bar - 4}
            height={Math.max(H - y(d.value), d.value > 0 ? 2 : 0)}
            rx={3}
            fill="currentColor"
            className={d.value >= target * 0.9 ? colorClass : `${colorClass} opacity-40`}
          />
        ))}
        <line x1={0} x2={320} y1={y(target)} y2={y(target)} stroke="currentColor" strokeDasharray="4 4" className="text-chalk/50" />
        <text x={0} y={H + 12} className="fill-soft text-[9px]">
          {days.length} days ago
        </text>
        <text x={320} y={H + 12} textAnchor="end" className="fill-soft text-[9px]">
          today
        </text>
      </svg>
      <p className="mt-2 text-sm text-soft">
        <span className="font-semibold text-chalk">{hit} of {days.length} days</span> within 10% of your {target.toLocaleString("en-PH")} {unit}{" "}
        target.
      </p>
    </>
  );
}
