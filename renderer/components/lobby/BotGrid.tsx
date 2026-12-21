import { useState } from "react";
import {
  Avatar,
  Chip,
  Group,
  SimpleGrid,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import Stagger from "@/components/motion/Stagger";
import { BOTS, difficultyOf, type Difficulty } from "@/lib/bots/bots";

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
}: {
  selectedId?: string;
  onSelect: (botId: string) => void;
}): React.JSX.Element => {
  const { t, i18n } = useTranslation(["lobby"]);
  const [filter, setFilter] = useState<Difficulty | "all">("all");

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
      <SimpleGrid cols={2} spacing="xs">
        <Stagger step={30} maxDelay={400}>
          {BOTS.filter(
            (b) => filter === "all" || difficultyOf(b.rating) === filter,
          ).map((bot) => {
            const selected = selectedId === bot.id;
            return (
              <UnstyledButton
                key={bot.id}
                className="dm-lift"
                onClick={() => onSelect(bot.id)}
                aria-pressed={selected}
                p="sm"
                style={{
                  border: `${selected ? 2 : 1}px solid ${
                    selected
                      ? "var(--mantine-primary-color-filled)"
                      : "var(--mantine-color-default-border)"
                  }`,
                  borderRadius: "var(--mantine-radius-md)",
                  textAlign: "center",
                }}
              >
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
              </UnstyledButton>
            );
          })}
        </Stagger>
      </SimpleGrid>
    </Stack>
  );
};

export default BotGrid;
