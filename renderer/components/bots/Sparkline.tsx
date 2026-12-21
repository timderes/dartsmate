/** Minimal SVG line for a short series; undefined values are skipped. */
const Sparkline = ({
  values,
  width = 160,
  height = 40,
  reference,
}: {
  values: (number | undefined)[];
  width?: number;
  height?: number;
  /** Optional horizontal reference line (e.g. the bot's rating). */
  reference?: number;
}): React.JSX.Element | null => {
  const pts = values
    .map((v, i) => ({ v, i }))
    .filter((p): p is { v: number; i: number } => p.v !== undefined);
  if (pts.length < 2) return null;
  const all = [...pts.map((p) => p.v), ...(reference ? [reference] : [])];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const pad = 4;
  const x = (i: number) =>
    pad + (i / Math.max(values.length - 1, 1)) * (width - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / span) * (height - pad * 2);
  const d = pts.map((p, k) => `${k ? "L" : "M"}${x(p.i)},${y(p.v)}`).join(" ");
  return (
    <svg width={width} height={height} role="img" aria-hidden>
      {reference !== undefined && (
        <line
          x1={pad}
          x2={width - pad}
          y1={y(reference)}
          y2={y(reference)}
          stroke="var(--mantine-color-dimmed)"
          strokeDasharray="3 3"
          strokeWidth={1}
        />
      )}
      <path
        d={d}
        fill="none"
        stroke="var(--mantine-primary-color-filled)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {pts.map((p) => (
        <circle
          key={p.i}
          cx={x(p.i)}
          cy={y(p.v)}
          r={2.5}
          fill="var(--mantine-primary-color-filled)"
        />
      ))}
    </svg>
  );
};

export default Sparkline;
