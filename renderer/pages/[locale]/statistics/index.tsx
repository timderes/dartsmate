import { useEffect, useState } from "react";
import { useTranslation } from "next-i18next/pages";
import {
  Badge,
  Group,
  Paper,
  Progress,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import { IconRobot } from "@tabler/icons-react";
import { makeStaticProperties } from "@/lib/getStatic";
import DefaultLayout from "@/components/layouts/Default";
import FadeIn from "@/components/motion/FadeIn";
import Stagger from "@/components/motion/Stagger";
import Stat from "@/components/content/Stat";
import LineChartSvg from "@/components/statistics/LineChartSvg";
import ProStatsPanel from "@/components/statistics/ProStatsPanel";
import useDefaultProfile from "@/hooks/getDefaultProfile";
import getAllMatchesFromDatabase from "@/lib/db/matches/getAllMatches";
import {
  computePlayerOverview,
  type PlayerOverview,
} from "@/lib/playing/stats/playerOverview";
import { getLocaleDate } from "@/utils/misc/getLocalDate";

const StatisticsPage = () => {
  const { t } = useTranslation(["statistics", "common"]);
  const profile = useDefaultProfile();
  const [overview, setOverview] = useState<PlayerOverview>();

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    getAllMatchesFromDatabase()
      .then((matches) => {
        if (!cancelled)
          setOverview(computePlayerOverview(matches, profile.uuid));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [profile]);

  if (!profile) {
    return (
      <DefaultLayout withNavbarOpen>{t("statistics:noProfile")}</DefaultLayout>
    );
  }

  const header = (
    <FadeIn>
      <Title>{t("statistics:title")}</Title>
      <Text c="dimmed">{t("statistics:subtitle")}</Text>
    </FadeIn>
  );

  if (!overview) {
    return (
      <DefaultLayout withNavbarOpen>
        <Stack p="md">{header}</Stack>
      </DefaultLayout>
    );
  }

  if (overview.matches === 0) {
    return (
      <DefaultLayout withNavbarOpen>
        <Stack p="md">
          {header}
          <Text>{t("statistics:empty")}</Text>
        </Stack>
      </DefaultLayout>
    );
  }

  const o = overview;
  const dec = { decimalScale: 2, fixedDecimalScale: true } as const;
  const tiles = (
    <SimpleGrid cols={{ base: 2, sm: 3, lg: 6 }}>
      <Stagger step={40}>
        <Stat text={t("statistics:kpi.matches")} value={o.matches} />
        <Stat text={t("statistics:kpi.wins")} value={o.wins} />
        <Stat
          text={t("statistics:kpi.winRate")}
          value={o.winRate}
          suffix=" %"
          decimalScale={0}
        />
        <Stat text={t("statistics:kpi.average")} value={o.average} {...dec} />
        <Stat
          text={t("statistics:kpi.bestAverage")}
          value={o.bestAverage}
          {...dec}
        />
        <Stat
          text={t("statistics:kpi.firstNine")}
          value={o.firstNineAverage}
          {...dec}
        />
        <Stat text={t("statistics:kpi.highestScore")} value={o.highestScore} />
        <Stat text={t("statistics:kpi.oneEighties")} value={o.count180} />
        <Stat text={t("statistics:kpi.checkouts")} value={o.checkouts} />
        <Stat
          text={t("statistics:kpi.highestCheckout")}
          value={o.highestCheckout}
        />
        {o.doubleQuote !== undefined ? (
          <Tooltip label={t("statistics:hints.doubleQuote")} multiline w={260}>
            <div>
              <Stat
                text={t("statistics:kpi.doubleQuote")}
                value={Math.round(o.doubleQuote)}
                suffix=" %"
              />
            </div>
          </Tooltip>
        ) : (
          <Stat text={t("statistics:kpi.doubleQuote")} value={0} suffix=" %" />
        )}
        <Stat text={t("statistics:kpi.darts")} value={o.darts} />
      </Stagger>
    </SimpleGrid>
  );

  return (
    <DefaultLayout withNavbarOpen>
      <Stack p="md" gap="lg">
        {header}
        <Paper withBorder p="md">
          {tiles}
        </Paper>

        <FadeIn delay={120}>
          <ProStatsPanel
            players={[
              {
                name: profile.username,
                color: `var(--mantine-color-${profile.color.split(".")[0]}-6)`,
                stats: o.pro,
              },
            ]}
          />
        </FadeIn>

        <FadeIn delay={150}>
          <Paper withBorder p="md">
            <Title order={4} mb="sm">
              {t("statistics:chart.averageTitle")}
            </Title>
            {o.averageSeries.length >= 2 ? (
              <LineChartSvg
                area
                xLabel={t("statistics:chart.match")}
                formatY={(v) => v.toFixed(2)}
                series={[
                  {
                    name: profile.username,
                    color: `var(--mantine-color-${profile.color.split(".")[0]}-6)`,
                    points: o.averageSeries.map((s, i) => ({
                      x: i + 1,
                      y: s.average,
                    })),
                  },
                ]}
              />
            ) : (
              <Text c="dimmed">{t("statistics:chart.needTwo")}</Text>
            )}
          </Paper>
        </FadeIn>

        <FadeIn delay={220}>
          <Paper withBorder p="md">
            <Group gap="xs" mb="xs">
              <IconRobot size={20} />
              <Title order={4}>{t("statistics:bots.title")}</Title>
            </Group>
            {o.botSummary.played > 0 ? (
              <Stack gap={6}>
                <Text>
                  {t("statistics:bots.summary", {
                    wins: o.botSummary.wins,
                    played: o.botSummary.played,
                  })}
                </Text>
                <Progress
                  value={(o.botSummary.wins / o.botSummary.played) * 100}
                  size="lg"
                  radius="xl"
                  color="green"
                />
              </Stack>
            ) : (
              <Text c="dimmed">{t("statistics:bots.none")}</Text>
            )}
          </Paper>
        </FadeIn>

        {o.opponents.length > 0 && (
          <FadeIn delay={290}>
            <Paper withBorder p="md">
              <Title order={4} mb="sm">
                {t("statistics:opponents.title")}
              </Title>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>{t("statistics:opponents.name")}</Table.Th>
                    <Table.Th>{t("statistics:opponents.played")}</Table.Th>
                    <Table.Th>{t("statistics:opponents.record")}</Table.Th>
                    <Table.Th>{t("statistics:opponents.average")}</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {o.opponents.map((opp) => (
                    <Table.Tr key={opp.uuid}>
                      <Table.Td>
                        <Group gap="xs">
                          {opp.name}
                          {opp.isBot && (
                            <Badge size="xs" variant="light">
                              {t("statistics:opponents.bot")}
                            </Badge>
                          )}
                        </Group>
                      </Table.Td>
                      <Table.Td>{opp.played}</Table.Td>
                      <Table.Td>
                        {opp.wins} / {opp.losses}
                      </Table.Td>
                      <Table.Td ff="monospace">
                        {opp.average.toFixed(1)}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Paper>
          </FadeIn>
        )}

        <FadeIn delay={360}>
          <Paper withBorder p="md">
            <Title order={4} mb="sm">
              {t("statistics:recent.title")}
            </Title>
            <Stack gap="xs">
              {o.recent.map((m) => (
                <Group key={m.uuid} justify="space-between" wrap="nowrap">
                  <Group gap="sm" wrap="nowrap">
                    <Badge color={m.won ? "green" : "red"} variant="light">
                      {m.won
                        ? t("statistics:recent.won")
                        : t("statistics:recent.lost")}
                    </Badge>
                    <Text truncate>
                      {t("statistics:recent.against", {
                        names: m.opponents.join(", ") || "-",
                      })}
                    </Text>
                  </Group>
                  <Group gap="md" wrap="nowrap">
                    <Text ff="monospace" size="sm">
                      {t("statistics:recent.avg", {
                        value: m.average.toFixed(1),
                      })}
                    </Text>
                    <Text c="dimmed" size="sm">
                      {getLocaleDate(m.createdAt)}
                    </Text>
                  </Group>
                </Group>
              ))}
            </Stack>
          </Paper>
        </FadeIn>
      </Stack>
    </DefaultLayout>
  );
};

export default StatisticsPage;

export const getStaticProps = makeStaticProperties(["common", "statistics"]);

export { getStaticPaths } from "@/lib/getStatic";
