import { NumberFormatter, Stack, Text } from "@mantine/core";
import type { NumberFormatterProps } from "@mantine/core";

type StatProps = {
  text: string;
  value: number;
} & NumberFormatterProps;

/** Shows a plain, exact number. Whole numbers by default; pass `decimalScale` for averages. */
const Stat = ({ text, value, decimalScale = 0, ...props }: StatProps) => (
  <Stack gap="xs">
    <Text c="dimmed" fz="xs">
      {text}
    </Text>
    <Text fw="bold" ff="mono" fz="xl">
      <NumberFormatter
        value={Number.isFinite(value) ? value : 0}
        decimalScale={decimalScale}
        fixedDecimalScale={decimalScale > 0}
        {...props}
      />
    </Text>
  </Stack>
);

export default Stat;
