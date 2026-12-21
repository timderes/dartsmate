import { useState } from "react";
import {
  Avatar,
  Badge,
  Chip,
  Group,
  Select,
  SimpleGrid,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import Stagger from "@/components/motion/Stagger";
import { BOTS, difficultyOf, type Difficulty } from "@/lib/bots/bots";
import {
  filterBots,
  sortBots,
  type BotFilter,
  type BotRecord,
  type BotSort,
} from "@/lib/bots/botRecords";
import DuelDots from "@/components/bots/DuelDots";

const SORTS: BotSort[] = [
  "strength",
  "strengthDesc",
  "wins",
  "winRate",
  "name",
];
const BALANCE_FILTERS: BotFilter[] = [
  "all",
  "played",
  "unplayed",
  "unbeaten",
  "lost",
];

const FILTERS: (Difficulty | "all")[] = [
  "all",
  "easy",
  "light",
  "medium",
  "hard",
];

const BotGrid = ({
  selectedId,
  onSelect,
  records = {},
}: {
  records?: Record<string, BotRecord>;
  selectedId?: string;
  onSelect: (botId: string) => void;
}): React.JSX.Element => {
  const { t, i18n } = useTranslation(["lobby"]);
  const [filter, setFilter] = useState<Difficulty | "all">("all");
  const [sort, setSort] = useState<BotSort>("strength");
  const [balance, setBalance] = useState<BotFilter>("all");
  const visible = sortBots(
    filterBots(
      BOTS.filter((b) => filter === "all" || difficultyOf(b.rating) === filter),
      records,
      balance,
    ),
    records,
    sort,
  );

  const countryName = (iso: string): string =>
    new Intl.DisplayNames([i18n.language], { type: "region" }).of(iso) ?? iso;

  return (
    <Stack gap="sm">
      <Chip.Group
        multiple={false}
        value={filter}
        onChange={(v) => setFilter(v as Difficulty | "all")}
      >
        <Group gap={6}>
          {FILTERS.map((f) => (
            <Chip key={f} value={f} size="xs">
              {f === "all"
                ? t("lobby:bots.all")
                : t(`lobby:bots.difficulty.${f}`)}
            </Chip>
          ))}
        </Group>
      </Chip.Group>
      <Group gap="xs" grow>
        <Select
          size="xs"
          allowDeselect={false}
          label={t("lobby:bots.sort.label")}
          value={sort}
          onChange={(v) => v && setSort(v)}
          data={SORTS.map((x) => ({
            value: x,
            label: t(`lobby:bots.sort.${x}`),
          }))}
        />
        <Select
          size="xs"
          allowDeselect={false}
          label={t("lobby:bots.balanceFilter.label")}
          value={balance}
          onChange={(v) => v && setBalance(v)}
          data={BALANCE_FILTERS.map((x) => ({
            value: x,
            label: t(`lobby:bots.balanceFilter.${x}`),
          }))}
        />
      </Group>
      {visible.length === 0 && (
        <Text size="sm" c="dimmed">
          {t("lobby:bots.none")}
        </Text>
      )}
      <SimpleGrid cols={{ base: 2, xl: 3 }} spacing="xs">
        <Stagger step={30} maxDelay={400}>
          {visible.map((bot) => {
            const rec = records[bot.id];
            const selected = selectedId === bot.id;
            return (
              <UnstyledButton
                key={bot.id}
                className="dm-lift"
                onClick={() => onSelect(bot.id)}
                aria-pressed={selected}
                p="sm"
                style={{
                  position: "relative",
                  border: `${selected ? 2 : 1}px solid ${
                    selected
                      ? "var(--mantine-primary-color-filled)"
                      : "var(--mantine-color-default-border)"
                  }`,
                  borderRadius: "var(--mantine-radius-md)",
                  textAlign: "center",
                }}
              >
                {rec && rec.played > 0 && (
                  <Badge
                    size="xs"
                    variant="light"
                    color={
                      rec.wins > rec.losses
                        ? "green"
                        : rec.wins < rec.losses
                          ? "red"
                          : "gray"
                    }
                    style={{ position: "absolute", top: 6, right: 6 }}
                  >
                    {rec.wins}:{rec.losses}
                  </Badge>
                )}
                <Avatar src={bot.portrait} size={56} mx="auto" mb={6} />
                <Text fw={500} size="sm">
                  {bot.name}
                </Text>
                <Text size="xs" c="dimmed">
                  {countryName(bot.country)} · Ø {bot.rating}
                </Text>
                <Text size="xs" c="dimmed" lineClamp={2}>
                  {bot.tagline}
                </Text>
                {rec && rec.recent.length > 0 && (
                  <Group justify="center" mt={4}>
                    <DuelDots results={rec.recent.slice(-5)} size={7} />
                  </Group>
                )}
              </UnstyledButton>
            );
          })}
        </Stagger>
      </SimpleGrid>
    </Stack>
  );
};

export default BotGrid;
