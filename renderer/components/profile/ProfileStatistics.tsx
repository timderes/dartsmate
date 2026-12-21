import { useMemo } from "react";
import { useTranslation } from "next-i18next/pages";
import {
  Badge,
  Group,
  Paper,
  Progress,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { BarChart, DonutChart, LineChart } from "@mantine/charts";
import Stat from "@/components/content/Stat";
import FadeIn from "@/components/motion/FadeIn";
import ProStatsPanel from "@/components/statistics/ProStatsPanel";
import type { Match } from "@/types/match";
import type { Profile } from "@/types/profile";
import { computePlayerOverview } from "@/lib/playing/stats/playerOverview";
import {
  SCORE_BUCKETS,
  THROW_KINDS,
  computeProfileInsights,
  percent,
} from "@/lib/playing/stats/profileInsights";

type ProfileStatisticsProps = {
  profile: Profile;
  /** `undefined` while loading. */
  matches: Match[] | undefined;
};

const NO_ANIMATION = { isAnimationActive: false };
const CHART_H = 220;

const Tile = ({ children }: { children: React.ReactNode }) => (
  <Paper withBorder p="md">
    {children}
  </Paper>
);

/**
 * All statistics of one profile: raw numbers plus charts. Everything is
 * derived from the finished matches, so it is always consistent with the
 * history. Render with `key={profile.uuid}` so nothing leaks between profiles.
 */
const ProfileStatistics = ({ profile, matches }: ProfileStatisticsProps) => {
  const { t } = useTranslation(["profile", "common"]);

  const data = useMemo(() => {
    if (!matches) return undefined;
    return {
      o: computePlayerOverview(matches, profile.uuid),
      i: computeProfileInsights(matches, profile.uuid),
    };
  }, [matches, profile.uuid]);

  if (!data) {
    return (
      <Stack>
        <Skeleton height={80} />
        <Skeleton height={80} />
        <Skeleton height={240} />
      </Stack>
    );
  }

  const { o, i } = data;
  const dec = { decimalScale: 2, fixedDecimalScale: true } as const;
  const color = profile.color.split(".")[0];
  const bots = o.botSummary;

  const tiles = (
    <SimpleGrid cols={{ base: 2, sm: 3, lg: 6 }}>
      <Tile>
        <Stat text={t("common:stats.matches")} value={o.matches} />
      </Tile>
      <Tile>
        <Stat text={t("profile:wins")} value={o.wins} />
      </Tile>
      <Tile>
        <Stat text={t("profile:losses")} value={i.losses} />
      </Tile>
      <Tile>
        <Stat
          text={t("profile:winRate")}
          value={Math.round(o.winRate)}
          suffix=" %"
        />
      </Tile>
      <Tile>
        <Stat
          text={t("common:stats.trainings")}
          value={profile.statistics.playedTrainings}
        />
      </Tile>
      <Tile>
        <Stat text={t("common:stats.dartsThrown")} value={o.darts} />
      </Tile>
      <Tile>
        <Stat text={t("common:stats.avg")} value={o.average} {...dec} />
      </Tile>
      <Tile>
        <Stat
          text={t("profile:insights.bestAverage")}
          value={o.bestAverage}
          {...dec}
        />
      </Tile>
      <Tile>
        <Stat
          text={t("common:stats.firstNineAvg")}
          value={o.firstNineAverage}
          {...dec}
        />
      </Tile>
      <Tile>
        <Stat text={t("common:stats.highestScore")} value={o.highestScore} />
      </Tile>
      <Tile>
        <Stat text={t("common:stats.180s")} value={o.count180} />
      </Tile>
      <Tile>
        <Stat text={t("profile:insights.count140")} value={o.count140} />
      </Tile>
      <Tile>
        <Stat text={t("profile:insights.count100")} value={o.count100} />
      </Tile>
      <Tile>
        <Stat text={t("profile:insights.checkouts")} value={o.checkouts} />
      </Tile>
      <Tile>
        <Stat
          text={t("profile:insights.highestCheckout")}
          value={o.highestCheckout}
        />
      </Tile>
      <Tile>
        <Stat
          text={t("profile:insights.doubleQuote")}
          value={Math.round(o.doubleQuote ?? 0)}
          suffix=" %"
        />
      </Tile>
      <Tile>
        <Stat text={t("profile:insights.busts")} value={i.busts} />
      </Tile>
      <Tile>
        <Stat
          text={t("profile:insights.bustRate")}
          value={percent(i.busts, i.rounds)}
          suffix=" %"
        />
      </Tile>
    </SimpleGrid>
  );

  if (o.matches === 0) {
    return (
      <Stack>
        {tiles}
        <Text c="dimmed" fs="italic">
          {t("profile:insights.empty")}
        </Text>
      </Stack>
    );
  }

  const throwData = THROW_KINDS.map((k) => ({
    name: t(`profile:insights.throwKinds.${k}`),
    value: i.throwKinds[k],
  }));
  const bucketData = SCORE_BUCKETS.map((b) => ({
    name: b,
    value: i.scoreBuckets[b],
  }));
  const opponentData = o.opponents.slice(0, 8).map((x) => ({
    name: x.name,
    [t("profile:wins")]: x.wins,
    [t("profile:losses")]: x.losses,
  }));

  return (
    <FadeIn>
      <Stack gap="lg">
        {tiles}

        <ProStatsPanel
          players={[
            {
              name: profile.username,
              color: `var(--mantine-color-${color}-6)`,
              stats: o.pro,
            },
          ]}
        />

        <SimpleGrid cols={{ base: 1, lg: 2 }}>
          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("profile:insights.averageTrend")}
            </Title>
            {o.averageSeries.length >= 2 ? (
              <LineChart
                h={CHART_H}
                data={o.averageSeries.map((s, idx) => ({
                  match: idx + 1,
                  [t("common:stats.avg")]: Math.round(s.average * 100) / 100,
                }))}
                dataKey="match"
                series={[{ name: t("common:stats.avg"), color: `${color}.6` }]}
                curveType="monotone"
                withDots={o.averageSeries.length <= 30}
                valueFormatter={(v) => v.toFixed(2)}
                lineProps={NO_ANIMATION}
                yAxisProps={{ domain: ["auto", "auto"] }}
              />
            ) : (
              <Text c="dimmed">{t("profile:insights.needTwo")}</Text>
            )}
          </Paper>

          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("profile:insights.winLoss")}
            </Title>
            <Group justify="center">
              <DonutChart
                size={CHART_H - 60}
                thickness={24}
                withTooltip
                data={[
                  { name: t("profile:wins"), value: i.wins, color: "teal.6" },
                  {
                    name: t("profile:losses"),
                    value: i.losses,
                    color: "red.6",
                  },
                ]}
                pieProps={NO_ANIMATION}
              />
              <Stack gap={4}>
                <Text>
                  <Badge color="teal" variant="dot" mr="xs">
                    {t("profile:wins")}
                  </Badge>
                  {i.wins}
                </Text>
                <Text>
                  <Badge color="red" variant="dot" mr="xs">
                    {t("profile:losses")}
                  </Badge>
                  {i.losses}
                </Text>
              </Stack>
            </Group>
          </Paper>

          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("profile:insights.scoreDistribution")}
            </Title>
            <BarChart
              h={CHART_H}
              data={bucketData}
              dataKey="name"
              series={[
                {
                  name: "value",
                  label: t("profile:insights.rounds"),
                  color: `${color}.6`,
                },
              ]}
              barProps={NO_ANIMATION}
              withLegend={false}
            />
          </Paper>

          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("profile:insights.throwDistribution")}
            </Title>
            <BarChart
              h={CHART_H}
              data={throwData}
              dataKey="name"
              series={[
                {
                  name: "value",
                  label: t("common:stats.darts"),
                  color: `${color}.6`,
                },
              ]}
              barProps={NO_ANIMATION}
              withLegend={false}
            />
            <Text c="dimmed" fz="xs" mt="xs">
              {t("profile:insights.hitRate", {
                value: percent(i.throwTotal - i.throwKinds.miss, i.throwTotal),
              })}
            </Text>
          </Paper>
        </SimpleGrid>

        {opponentData.length > 0 && (
          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("profile:insights.opponents")}
            </Title>
            <BarChart
              h={Math.max(CHART_H, opponentData.length * 36)}
              orientation="vertical"
              type="stacked"
              data={opponentData}
              dataKey="name"
              series={[
                { name: t("profile:wins"), color: "teal.6" },
                { name: t("profile:losses"), color: "red.6" },
              ]}
              barProps={NO_ANIMATION}
              withLegend
              legendProps={{ verticalAlign: "bottom" }}
              xAxisProps={{ allowDecimals: false }}
            />
          </Paper>
        )}

        <SimpleGrid cols={{ base: 1, lg: 2 }}>
          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("profile:insights.botsTitle")}
            </Title>
            {bots.played > 0 ? (
              <Stack gap={6}>
                <Text>
                  {t("profile:insights.botsSummary", {
                    wins: bots.wins,
                    played: bots.played,
                  })}
                </Text>
                <Progress
                  value={percent(bots.wins, bots.played)}
                  size="lg"
                  radius="xl"
                />
                <Text c="dimmed" fz="xs">
                  {t("profile:insights.humanSummary", {
                    wins: o.wins - bots.wins,
                    played: o.matches - bots.played,
                  })}
                </Text>
              </Stack>
            ) : (
              <Text c="dimmed">{t("profile:insights.noBots")}</Text>
            )}
          </Paper>

          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("profile:insights.modes")}
            </Title>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>{t("common:stats.matches")}</Table.Th>
                  <Table.Th>{t("profile:wins")}</Table.Th>
                  <Table.Th>{t("profile:winRate")}</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {i.modes.map((m) => (
                  <Table.Tr key={m.mode}>
                    <Table.Td>
                      {m.mode} ({m.played})
                    </Table.Td>
                    <Table.Td>{m.wins}</Table.Td>
                    <Table.Td ff="monospace">
                      {percent(m.wins, m.played)} %
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Paper>
        </SimpleGrid>
      </Stack>
    </FadeIn>
  );
};

export default ProfileStatistics;
