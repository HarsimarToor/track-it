type Props = {
  /** 0–1: how full the ring is. Values above 1 show a full ring. */
  progress: number;
  /** Tailwind text colour class for the filled part, e.g. "text-kcal". */
  colorClass: string;
  size?: number;
  label: string;
  value: string;
};

/**
 * A progress ring drawn with SVG. Used on the landing page now and on the
 * Today screen later (calories, protein, water).
 */
export function Ring({ progress, colorClass, size = 96, label, value }: Props) {
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = Math.min(Math.max(progress, 0), 1) * circumference;

  return (
    <figure className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label}: ${value}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-edge" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className={colorClass}
        />
        <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" className="fill-chalk text-sm font-bold">
          {value}
        </text>
      </svg>
      <figcaption className="text-xs font-semibold text-soft">{label}</figcaption>
    </figure>
  );
}
