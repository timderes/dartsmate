import { Group, Paper, Progress, SimpleGrid, Stack, Text } from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import { useCountUp } from "@/components/motion/CountUp";
import type { BotRecord } from "@/lib/bots/botRecords";
import type { BotProfile } from "@/lib/bots/types";
import DuelDots from "./DuelDots";
import Sparkline from "./Sparkline";

const Metric = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <Stack gap={0} align="center">
    <Text fw={700} size="lg">
      {children}
    </Text>
    <Text size="xs" c="dimmed">
      {label}
    </Text>
  </Stack>
);

const fmt = (n: number | undefined): string =>
  n === undefined ? "–" : n.toFixed(1);

/** The player's balance against one bot. */
const BotRecordCard = ({
  bot,
  record,
}: {
  bot: BotProfile;
  record: BotRecord | undefined;
}): React.JSX.Element => {
  const { t } = useTranslation(["lobby"]);
  const wins = useCountUp(record?.wins ?? 0);
  const losses = useCountUp(record?.losses ?? 0);
  if (!record || record.played === 0)
    return (
      <Paper withBorder p="md" radius="md">
        <Text size="sm" c="dimmed">
          {t("lobby:bots.firstMeeting")}
        </Text>
      </Paper>
    );
  const rate = Math.round((record.wins / record.played) * 100);
  const diff =
    record.playerAverage !== undefined
      ? record.playerAverage - bot.rating
      : undefined;
  return (
    <Paper withBorder p="md" radius="md">
      <Stack gap="sm">
        <Text fw={500}>{t("lobby:bots.balance")}</Text>
        <SimpleGrid cols={4} spacing="xs">
          <Metric label={t("lobby:bots.wins")}>{Math.round(wins)}</Metric>
          <Metric label={t("lobby:bots.losses")}>{Math.round(losses)}</Metric>
          <Metric label={t("lobby:bots.rate")}>{rate} %</Metric>
          <Metric label={t("lobby:bots.played")}>{record.played}</Metric>
        </SimpleGrid>
        <Progress.Root size="sm">
          <Progress.Section value={rate} color="green" />
          <Progress.Section value={100 - rate} color="red" />
        </Progress.Root>
        <Group justify="space-between">
          <Text size="sm">
            {t("lobby:bots.yourAverage")}: <b>{fmt(record.playerAverage)}</b>
          </Text>
          <Text size="sm">
            {t("lobby:bots.botAverage")}: <b>{fmt(record.botAverage)}</b>
          </Text>
        </Group>
        {diff !== undefined && (
          <Text size="xs" c={diff >= 0 ? "green" : "red"}>
            {t("lobby:bots.vsRating", {
              DIFF: `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}`,
              RATING: bot.rating,
            })}
          </Text>
        )}
        <Group justify="space-between" wrap="nowrap">
          <Stack gap={4}>
            <Text size="xs" c="dimmed">
              {t("lobby:bots.lastDuels")}
            </Text>
            <DuelDots
              results={record.recent}
              labels={{
                win: t("lobby:bots.wins"),
                loss: t("lobby:bots.losses"),
                draw: t("lobby:bots.draws"),
              }}
            />
          </Stack>
          <Stack gap={4} align="flex-end">
            <Text size="xs" c="dimmed">
              {t("lobby:bots.trend")}
            </Text>
            <Sparkline values={record.averageTrend} reference={bot.rating} />
          </Stack>
        </Group>
      </Stack>
    </Paper>
  );
};

export default BotRecordCard;
