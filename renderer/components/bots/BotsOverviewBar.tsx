import { Group, Paper, Stack, Text } from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import type { BotsOverview } from "@/lib/bots/botRecords";

const Item = ({ label, value }: { label: string; value: string }) => (
  <Stack gap={0}>
    <Text fw={600}>{value}</Text>
    <Text size="xs" c="dimmed">
      {label}
    </Text>
  </Stack>
);

/** Overall balance against all bots. */
const BotsOverviewBar = ({
  overview,
}: {
  overview: BotsOverview;
}): React.JSX.Element => {
  const { t } = useTranslation(["lobby"]);
  return (
    <Paper withBorder p="sm" radius="md">
      <Group gap="xl">
        <Item
          label={t("lobby:bots.overall")}
          value={`${overview.wins}:${overview.losses}`}
        />
        <Item
          label={t("lobby:bots.beaten")}
          value={`${overview.beaten}/${overview.total}`}
        />
        <Item
          label={t("lobby:bots.strongestBeaten")}
          value={
            overview.strongestBeaten
              ? `${overview.strongestBeaten.name} (Ø ${overview.strongestBeaten.rating})`
              : "–"
          }
        />
        <Item
          label={t("lobby:bots.favorite")}
          value={overview.favorite?.name ?? "–"}
        />
      </Group>
    </Paper>
  );
};

export default BotsOverviewBar;
