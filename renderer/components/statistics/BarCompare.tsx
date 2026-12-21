import { Stack, Text } from "@mantine/core";
import classes from "./charts.module.css";

export type BarEntry = { name: string; color: string; value: number };

type Props = {
  label: string;
  entries: BarEntry[];
  format?: (v: number) => string;
  /** Scale for the bars; defaults to the biggest value. */
  max?: number;
  delay?: number;
};

/** One metric, one bar per player; the best value gets emphasis. */
const BarCompare = ({
  label,
  entries,
  format = (v) => String(Math.round(v * 100) / 100),
  max,
  delay = 0,
}: Props) => {
  const top = max ?? Math.max(...entries.map((e) => e.value), 1);
  const best = Math.max(...entries.map((e) => e.value));
  return (
    <Stack gap={4}>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      {entries.map((e, i) => (
        <div key={e.name} className={classes.barRow}>
          <Text size="sm" truncate className={classes.barName}>
            {e.name}
          </Text>
          <div className={classes.barTrack}>
            <div
              className={classes.bar}
              style={{
                width: `${Math.min(100, (e.value / top) * 100)}%`,
                background: e.color,
                opacity: e.value === best ? 1 : 0.6,
                animationDelay: `${delay + i * 60}ms`,
              }}
            />
          </div>
          <Text
            size="sm"
            ff="monospace"
            fw={e.value === best ? 700 : 400}
            className={classes.barValue}
          >
            {format(e.value)}
          </Text>
        </div>
      ))}
    </Stack>
  );
};

export default BarCompare;
