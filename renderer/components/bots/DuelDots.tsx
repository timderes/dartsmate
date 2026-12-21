import { Group, Tooltip } from "@mantine/core";
import type { DuelResult } from "@/lib/bots/botRecords";

const COLOR: Record<DuelResult, string> = {
  win: "var(--mantine-color-green-6)",
  loss: "var(--mantine-color-red-6)",
  draw: "var(--mantine-color-gray-5)",
};

/** Last duels as coloured dots, oldest left, newest right. */
const DuelDots = ({
  results,
  size = 10,
  labels,
}: {
  results: DuelResult[];
  size?: number;
  labels?: Record<DuelResult, string>;
}): React.JSX.Element => (
  <Group gap={4} wrap="nowrap">
    {results.map((r, i) => (
      <Tooltip key={i} label={labels?.[r] ?? r} disabled={!labels}>
        <span
          className="dm-enter"
          style={
            {
              "--dm-delay": `${i * 40}ms`,
              width: size,
              height: size,
              borderRadius: "50%",
              background: COLOR[r],
              display: "inline-block",
            } as React.CSSProperties
          }
        />
      </Tooltip>
    ))}
  </Group>
);

export default DuelDots;
