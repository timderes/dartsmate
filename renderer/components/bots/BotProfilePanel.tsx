import {
  Avatar,
  Badge,
  Group,
  Paper,
  Rating,
  Stack,
  Text,
} from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import { difficultyOf } from "@/lib/bots/bots";
import { strengthStars, traitsOf, type BotRecord } from "@/lib/bots/botRecords";
import type { BotProfile } from "@/lib/bots/types";
import BotRecordCard from "./BotRecordCard";

const DIFFICULTY_COLOR = {
  easy: "green",
  light: "lime",
  medium: "yellow",
  hard: "red",
} as const;

/** Profile card of the selected bot plus the player's balance against it. */
const BotProfilePanel = ({
  bot,
  record,
}: {
  bot: BotProfile;
  record: BotRecord | undefined;
}): React.JSX.Element => {
  const { t, i18n } = useTranslation(["lobby"]);
  const country =
    new Intl.DisplayNames([i18n.language], { type: "region" }).of(
      bot.country,
    ) ?? bot.country;
  const level = difficultyOf(bot.rating);
  return (
    <Stack gap="md">
      <Paper withBorder p="md" radius="md">
        <Group wrap="nowrap" align="flex-start">
          <Avatar
            src={bot.portrait}
            size={72}
            color={bot.color}
            style={{ border: `3px solid var(--mantine-color-${bot.color}-6)` }}
          >
            {bot.avatar}
          </Avatar>
          <Stack gap={4}>
            <Text fw={600} size="lg">
              {bot.name}
            </Text>
            <Text size="xs" c="dimmed">
              {country}
            </Text>
            <Group gap={6}>
              <Badge color={DIFFICULTY_COLOR[level]} variant="light">
                {t(`lobby:bots.difficulty.${level}`)}
              </Badge>
              <Badge variant="outline" color="gray">
                Ø {bot.rating}
              </Badge>
              <Rating
                value={strengthStars(bot.rating)}
                count={5}
                readOnly
                size="xs"
              />
            </Group>
          </Stack>
        </Group>
        <Text size="sm" mt="sm" fs="italic">
          {bot.tagline}
        </Text>
        <Group gap={6} mt="sm">
          {traitsOf(bot).map((trait) => (
            <Badge key={trait} size="sm" variant="dot" color={bot.color}>
              {t(`lobby:bots.trait.${trait}`)}
            </Badge>
          ))}
          <Badge size="sm" variant="light" color={bot.color}>
            {t("lobby:bots.signature", { ZONE: bot.favoriteZone ?? 20 })}
          </Badge>
        </Group>
      </Paper>
      <BotRecordCard bot={bot} record={record} />
    </Stack>
  );
};

export default BotProfilePanel;
