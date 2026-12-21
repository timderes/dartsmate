import { useMemo, useState } from "react";
import { useTranslation } from "next-i18next/pages";
import {
  Badge,
  Group,
  Paper,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import type { DartThrow, Match } from "@/types/match";
import { analyzeRounds } from "@/lib/playing/stats/analyzeRounds";
import { computePlayerMatchStats } from "@/lib/playing/stats/playerMatchStats";
import BarCompare from "./BarCompare";
import LineChartSvg from "./LineChartSvg";
import { cssColor } from "./chartColor";

const dartLabel = (d: DartThrow, miss: string): string => {
  if (d.score === 0) return miss;
  if (d.isBullseye) return "Bull";
  if (d.isTriple) return `T${d.score / 3}`;
  if (d.isDouble) return `D${d.score / 2}`;
  return String(d.score);
};

export const MatchStatsPanels = ({ matchData }: { matchData: Match }) => {
  const { t } = useTranslation();
  const [leg, setLeg] = useState("0");

  const analyzed = useMemo(
    () =>
      matchData.players.map((p) => ({
        player: p,
        rounds: analyzeRounds(
          p.rounds,
          matchData.initialScore,
          matchData.matchCheckout,
        ),
        stats: computePlayerMatchStats(
          p.rounds,
          matchData.initialScore,
          matchData.matchCheckout,
        ),
      })),
    [matchData],
  );

  const legCount = Math.max(
    1,
    ...analyzed.flatMap((a) => a.rounds.map((r) => r.legIndex + 1)),
  );

  const entries = (pick: (s: (typeof analyzed)[number]["stats"]) => number) =>
    analyzed.map((a) => ({
      name: a.player.username,
      color: cssColor(a.player.color),
      value: pick(a.stats),
    }));

  const dec = (v: number) => v.toFixed(1);
  const int = (v: number) => String(Math.round(v));
  const hasDouble = analyzed.some((a) => a.stats.doubleQuote !== undefined);

  const series = analyzed.map((a) => {
    const inLeg = a.rounds.filter((r) => r.legIndex === Number(leg));
    return {
      name: a.player.username,
      color: cssColor(a.player.color),
      points: [
        ...(inLeg.length ? [{ x: 0, y: inLeg[0].startRemaining }] : []),
        ...inLeg.map((r, i) => ({ x: i + 1, y: r.endRemaining })),
      ],
    };
  });

  return (
    <Stack gap="lg" py="md">
      <Paper withBorder p="md">
        <Title order={4} mb="sm">
          {t("results:chartTitle.comparison")}
        </Title>
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          <BarCompare
            label={t("results:metrics.average")}
            entries={entries((s) => s.average)}
            format={dec}
          />
          <BarCompare
            label={t("results:metrics.firstNine")}
            entries={entries((s) => s.firstNineAverage)}
            format={dec}
            delay={80}
          />
          <BarCompare
            label={t("results:metrics.highestScore")}
            entries={entries((s) => s.highestScore)}
            max={180}
            format={int}
            delay={160}
          />
          <BarCompare
            label={t("results:metrics.darts")}
            entries={entries((s) => s.darts)}
            format={int}
            delay={240}
          />
          <BarCompare
            label={t("results:metrics.oneEighties")}
            entries={entries((s) => s.count180)}
            format={int}
            delay={320}
          />
          <BarCompare
            label={t("results:metrics.busts")}
            entries={entries((s) => s.busts)}
            format={int}
            delay={400}
          />
          {hasDouble && (
            <BarCompare
              label={t("results:metrics.doubleQuote")}
              entries={entries((s) => s.doubleQuote ?? 0)}
              max={100}
              format={(v) => `${Math.round(v)} %`}
              delay={480}
            />
          )}
        </SimpleGrid>
      </Paper>

      <Paper withBorder p="md">
        <Group justify="space-between" mb="sm">
          <Title order={4}>{t("results:chartTitle.remaining")}</Title>
          {legCount > 1 && (
            <SegmentedControl
              size="xs"
              value={leg}
              onChange={setLeg}
              data={Array.from({ length: legCount }, (_, i) => ({
                value: String(i),
                label: t("results:chartTitle.leg", { n: i + 1 }),
              }))}
            />
          )}
        </Group>
        <LineChartSvg
          key={leg}
          series={series}
          step
          yMin={0}
          yMax={matchData.initialScore}
          xLabel={t("results:throwList.round")}
        />
      </Paper>
    </Stack>
  );
};

export const ThrowList = ({ matchData }: { matchData: Match }) => {
  const { t } = useTranslation();
  const miss = t("results:throwList.miss");
  return (
    <Stack gap="lg" py="md">
      {matchData.players.map((player) => {
        const rounds = analyzeRounds(
          player.rounds,
          matchData.initialScore,
          matchData.matchCheckout,
        );
        return (
          <Paper key={player.uuid} withBorder p="md">
            <Title order={4} mb="sm">
              {player.username}
            </Title>
            {rounds.length === 0 ? (
              <Text c="dimmed">{t("results:throwList.empty")}</Text>
            ) : (
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>{t("results:throwList.round")}</Table.Th>
                    <Table.Th>{t("results:throwList.darts")}</Table.Th>
                    <Table.Th>{t("results:throwList.total")}</Table.Th>
                    <Table.Th>{t("results:throwList.left")}</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {rounds.map((r) => (
                    <Table.Tr key={r.index}>
                      <Table.Td>{r.index + 1}</Table.Td>
                      <Table.Td ff="monospace">
                        {(player.rounds[r.index].throwDetails ?? [])
                          .map((d) => dartLabel(d, miss))
                          .join("  ")}
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          {r.scored}
                          {r.bust && (
                            <Badge size="xs" color="red" variant="light">
                              {t("results:throwList.bust")}
                            </Badge>
                          )}
                          {r.checkout && (
                            <Badge size="xs" color="green" variant="light">
                              {t("results:throwList.checkout")}
                            </Badge>
                          )}
                        </Group>
                      </Table.Td>
                      <Table.Td ff="monospace">{r.endRemaining}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </Paper>
        );
      })}
    </Stack>
  );
};
