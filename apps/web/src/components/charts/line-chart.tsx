type Point = { date: string; value: number };

type Props = {
  /** Faint dots: every reading. */
  points: Point[];
  /** Bold line: the trend (e.g. 7-day average). Falls back to `points`. */
  trend?: Point[];
  unit: string;
  /** Optional dashed line, e.g. the goal weight. */
  target?: number;
  colorClass: string;
  height?: number;
};

const W = 320;

/**
 * A small line chart drawn as SVG on the server: no chart library, nothing
 * extra to download. Dates are spread evenly by calendar day.
 */
export function LineChart({ points, trend, unit, target, colorClass, height = 140 }: Props) {
  const line = trend ?? points;
  if (line.length < 2) {
    return <p className="py-6 text-center text-sm text-soft">Log a few more days to see a chart.</p>;
  }

  const time = (d: string) => new Date(`${d}T00:00:00Z`).getTime();
  const all = [...points, ...line].map((p) => p.value).concat(target !== undefined ? [target] : []);
  const min = Math.min(...all);
  const max = Math.max(...all);
  const pad = (max - min) * 0.15 || 1;
  const lo = min - pad;
  const hi = max + pad;
  const t0 = time(line[0]!.date);
  const t1 = Math.max(time(line.at(-1)!.date), t0 + 1);
  const x = (d: string) => ((time(d) - t0) / (t1 - t0)) * (W - 8) + 4;
  const y = (v: number) => height - 18 - ((v - lo) / (hi - lo)) * (height - 30);
  const fmt = (v: number) => `${Math.round(v * 10) / 10} ${unit}`;

  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img" aria-label={`From ${fmt(line[0]!.value)} to ${fmt(line.at(-1)!.value)}`}>
      {target !== undefined && target >= lo && target <= hi && (
        <>
          <line x1={0} x2={W} y1={y(target)} y2={y(target)} stroke="currentColor" strokeDasharray="4 4" className="text-edge" />
          <text x={W - 4} y={y(target) - 4} textAnchor="end" className="fill-soft text-[9px]">
            goal {fmt(target)}
          </text>
        </>
      )}
      {trend &&
        points.map((p) => <circle key={p.date} cx={x(p.date)} cy={y(p.value)} r={2} fill="currentColor" className="text-soft/50" />)}
      <polyline
        points={line.map((p) => `${x(p.date)},${y(p.value)}`).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        className={colorClass}
      />
      <text x={4} y={height - 4} className="fill-soft text-[9px]">
        {fmt(line[0]!.value)}
      </text>
      <text x={W - 4} y={height - 4} textAnchor="end" className="fill-chalk text-[10px] font-bold">
        {fmt(line.at(-1)!.value)}
      </text>
    </svg>
  );
}
