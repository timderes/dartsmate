import { useId, useState } from "react";
import { Group, Text } from "@mantine/core";
import classes from "./charts.module.css";

export type ChartPoint = { x: number; y: number };
export type ChartSeries = { name: string; color: string; points: ChartPoint[] };

type Props = {
  series: ChartSeries[];
  height?: number;
  /** Fixed y domain; otherwise derived from the data. */
  yMin?: number;
  yMax?: number;
  /** Draw a filled area below the first series. */
  area?: boolean;
  xLabel?: string;
  formatY?: (v: number) => string;
  /** Step line (remaining score only ever drops). */
  step?: boolean;
};

const W = 640;
const PAD = { l: 44, r: 14, t: 12, b: 28 };

const niceTicks = (min: number, max: number, count = 4): number[] => {
  if (max <= min) return [min];
  const raw = (max - min) / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step)
    out.push(v);
  return out;
};

const LineChartSvg = ({
  series,
  height = 260,
  yMin,
  yMax,
  area,
  xLabel,
  formatY = (v) => String(Math.round(v)),
  step,
}: Props) => {
  const id = useId();
  const [hover, setHover] = useState<number>();
  const pts = series.flatMap((s) => s.points);
  if (pts.length === 0) return null;

  const xs = pts.map((p) => p.x);
  const xLo = Math.min(...xs);
  const xHi = Math.max(...xs);
  const dataMin = Math.min(...pts.map((p) => p.y));
  const dataMax = Math.max(...pts.map((p) => p.y));
  const lo = yMin ?? Math.max(0, Math.floor(dataMin * 0.9));
  const hi = yMax ?? Math.max(lo + 1, Math.ceil(dataMax * 1.1));

  const sx = (x: number) =>
    PAD.l + (xHi === xLo ? 0.5 : (x - xLo) / (xHi - xLo)) * (W - PAD.l - PAD.r);
  const sy = (y: number) =>
    PAD.t + (1 - (y - lo) / (hi - lo)) * (height - PAD.t - PAD.b);

  const path = (points: ChartPoint[]): string =>
    points
      .map((p, i) => {
        if (i === 0) return `M${sx(p.x)},${sy(p.y)}`;
        return step
          ? `L${sx(p.x)},${sy(points[i - 1].y)}L${sx(p.x)},${sy(p.y)}`
          : `L${sx(p.x)},${sy(p.y)}`;
      })
      .join("");

  const xTicks = niceTicks(xLo, xHi, 6).filter(Number.isInteger);
  const hoverX = hover;
  const allX = [...new Set(xs)].sort((a, b) => a - b);

  return (
    <div className={classes.chart}>
      <svg
        viewBox={`0 0 ${W} ${height}`}
        width="100%"
        role="img"
        onMouseLeave={() => setHover(undefined)}
        onMouseMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const vx = ((e.clientX - box.left) / box.width) * W;
          let best = allX[0];
          for (const x of allX)
            if (Math.abs(sx(x) - vx) < Math.abs(sx(best) - vx)) best = x;
          setHover(best);
        }}
      >
        {niceTicks(lo, hi).map((t) => (
          <g key={t}>
            <line
              x1={PAD.l}
              x2={W - PAD.r}
              y1={sy(t)}
              y2={sy(t)}
              className={classes.grid}
            />
            <text
              x={PAD.l - 6}
              y={sy(t) + 4}
              textAnchor="end"
              className={classes.tick}
            >
              {formatY(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text
            key={t}
            x={sx(t)}
            y={height - 8}
            textAnchor="middle"
            className={classes.tick}
          >
            {t}
          </text>
        ))}
        {area && series[0] && (
          <>
            <defs>
              <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                <stop
                  offset="0"
                  stopColor={series[0].color}
                  stopOpacity={0.35}
                />
                <stop offset="1" stopColor={series[0].color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <path
              d={`${path(series[0].points)}L${sx(series[0].points.at(-1)!.x)},${sy(lo)}L${sx(series[0].points[0].x)},${sy(lo)}Z`}
              fill={`url(#${id})`}
              className={classes.areaIn}
            />
          </>
        )}
        {series.map((s) => (
          <g key={s.name}>
            <path
              d={path(s.points)}
              fill="none"
              stroke={s.color}
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              pathLength={1}
              className={classes.lineIn}
            />
            {s.points.length <= 40 &&
              s.points.map((p) => (
                <circle
                  key={p.x}
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r={3}
                  fill={s.color}
                />
              ))}
          </g>
        ))}
        {hoverX !== undefined && (
          <line
            x1={sx(hoverX)}
            x2={sx(hoverX)}
            y1={PAD.t}
            y2={height - PAD.b}
            className={classes.cursor}
          />
        )}
      </svg>
      <Group gap="md" mt={4} wrap="wrap" justify="space-between">
        <Group gap="md">
          {series.map((s) => {
            const p =
              hover !== undefined
                ? s.points.find((q) => q.x === hover)
                : undefined;
            return (
              <Group key={s.name} gap={6}>
                <span className={classes.dot} style={{ background: s.color }} />
                <Text size="sm">{s.name}</Text>
                {p && (
                  <Text size="sm" fw={700} ff="monospace">
                    {formatY(p.y)}
                  </Text>
                )}
              </Group>
            );
          })}
        </Group>
        {xLabel && (
          <Text size="xs" c="dimmed">
            {xLabel}
            {hover !== undefined ? ` ${hover}` : ""}
          </Text>
        )}
      </Group>
    </div>
  );
};

export default LineChartSvg;
