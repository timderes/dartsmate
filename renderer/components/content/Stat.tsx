import { NumberFormatter, Stack, Text } from "@mantine/core";
import type { NumberFormatterProps } from "@mantine/core";
import { useCountUp } from "@/components/motion/CountUp";

type StatProps = {
  text: string;
  value: number;
} & NumberFormatterProps;

const Stat = ({ text, value, ...props }: StatProps) => {
  const animated = useCountUp(value);
  return (
    <Stack gap="xs">
      <Text c="dimmed" fz="xs">
        {text}
      </Text>
      <Text fw="bold" ff="mono" fz="xl">
        <NumberFormatter value={animated} {...props} />
      </Text>
    </Stack>
  );
};

export default Stat;
