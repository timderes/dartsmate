import { useTranslation } from "next-i18next/pages";
import {
  Paper,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import { BarChart } from "@mantine/charts";
import type { PlayerMatchStats } from "@/lib/playing/stats/playerMatchStats";

export type ProStatsEntry = {
  name: string;
  /** Mantine colour ("blue.6") or CSS colour. */
  color: string;
  stats: PlayerMatchStats;
};

const NO_ANIMATION = { isAnimationActive: false };

type Row = {
  key: string;
  /** Text shown per player; undefined = no data. */
  text: (s: PlayerMatchStats) => string | undefined;
  /** Optional number used to emphasise the best value. */
  num?: (s: PlayerMatchStats) => number | undefined;
  better?: "high" | "low";
};

const fieldName = (field: number, bull: string) =>
  field === 25 ? bull : `D${field}`;

/**
 * Raw numbers plus charts of the "pro" statistics (checkout rate, doubles,
 * legs, throw-in, consistency, board distribution) for one or more players.
 * Values without data are hidden instead of shown as zero.
 */
const ProStatsPanel = ({ players }: { players: ProStatsEntry[] }) => {
  const { t, i18n } = useTranslation("common");
  const nf = (digits: number) =>
    new Intl.NumberFormat(i18n.language, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  const avg = (v: number) => nf(2).format(v);
  const int = (v: number) => nf(0).format(Math.round(v));
  const quote = (hits: number, total: number) =>
    `${hits}/${total} (${int((hits / total) * 100)} %)`;
  const bull = t("proStats.bull");

  const rows: Row[] = [
    {
      key: "exactRounds",
      text: (s) =>
        s.rounds > 0 && s.exactRounds < s.rounds
          ? `${s.exactRounds}/${s.rounds} (${int((s.exactRounds / s.rounds) * 100)} %)`
          : undefined,
    },
    {
      key: "average",
      text: (s) => (s.darts > 0 ? avg(s.average) : undefined),
      num: (s) => (s.darts > 0 ? s.average : undefined),
      better: "high",
    },
    {
      key: "realAverage",
      text: (s) =>
        s.realAverage !== undefined ? avg(s.realAverage) : undefined,
      num: (s) => s.realAverage,
      better: "high",
    },
    {
      key: "firstNine",
      text: (s) => (s.darts > 0 ? avg(s.firstNineAverage) : undefined),
      num: (s) => (s.darts > 0 ? s.firstNineAverage : undefined),
      better: "high",
    },
    {
      key: "checkout",
      text: (s) =>
        s.checkoutQuote !== undefined
          ? quote(s.checkouts, s.checkoutAttempts)
          : undefined,
      num: (s) => s.checkoutQuote,
      better: "high",
    },
    {
      key: "doubleQuote",
      text: (s) =>
        s.doubleQuote !== undefined
          ? quote(s.doubleHits, s.doubleAttempts)
          : undefined,
      num: (s) => s.doubleQuote,
      better: "high",
    },
    {
      key: "favouriteDouble",
      text: (s) => {
        const d = s.doubleFields.find((f) => f.field === s.favouriteDouble);
        return d
          ? `${fieldName(d.field, bull)} · ${d.hits}/${d.attempts}`
          : undefined;
      },
    },
    {
      key: "ownStart",
      text: (s) =>
        s.ownStart ? quote(s.ownStart.won, s.ownStart.played) : undefined,
      num: (s) => s.ownStart?.quote,
      better: "high",
    },
    {
      key: "breakOfThrow",
      text: (s) =>
        s.breakOfThrow
          ? quote(s.breakOfThrow.won, s.breakOfThrow.played)
          : undefined,
      num: (s) => s.breakOfThrow?.quote,
      better: "high",
    },
    {
      key: "legsWon",
      text: (s) => String(s.legsWon),
      num: (s) => s.legsWon,
      better: "high",
    },
    {
      key: "avgDartsPerLeg",
      text: (s) =>
        s.avgDartsPerLeg !== undefined ? avg(s.avgDartsPerLeg) : undefined,
      num: (s) => s.avgDartsPerLeg,
      better: "low",
    },
    {
      key: "bestLeg",
      text: (s) => s.bestLegDarts?.toString(),
      num: (s) => s.bestLegDarts,
      better: "low",
    },
    {
      key: "worstLeg",
      text: (s) => s.worstLegDarts?.toString(),
      num: (s) => s.worstLegDarts,
      better: "low",
    },
    ...(["legsIn9", "legsIn12", "legsIn15"] as const).map((key): Row => ({
      key,
      text: (s) => (s.legsWonExact > 0 ? String(s[key]) : undefined),
      num: (s) => (s.legsWonExact > 0 ? s[key] : undefined),
      better: "high",
    })),
    ...(["count60", "count100", "count140", "count180"] as const).map(
      (key): Row => ({
        key,
        text: (s) => String(s[key]),
        num: (s) => s[key],
        better: "high",
      }),
    ),
    {
      key: "highestScore",
      text: (s) => String(s.highestScore),
      num: (s) => s.highestScore,
      better: "high",
    },
    {
      key: "highestCheckout",
      text: (s) => (s.checkouts > 0 ? String(s.highestCheckout) : undefined),
      num: (s) => (s.checkouts > 0 ? s.highestCheckout : undefined),
      better: "high",
    },
    {
      key: "busts",
      text: (s) => String(s.busts),
      num: (s) => s.busts,
      better: "low",
    },
    {
      key: "consistency",
      text: (s) =>
        s.consistency !== undefined ? int(s.consistency) : undefined,
      num: (s) => s.consistency,
      better: "low",
    },
    {
      key: "roundTime",
      text: (s) =>
        s.avgRoundSeconds !== undefined
          ? `${int(s.avgRoundSeconds)} s`
          : undefined,
    },
    {
      key: "doubleShare",
      text: (s) =>
        s.doubleShare !== undefined ? `${int(s.doubleShare)} %` : undefined,
    },
    {
      key: "tripleShare",
      text: (s) =>
        s.tripleShare !== undefined ? `${int(s.tripleShare)} %` : undefined,
    },
  ];

  // Unique series names (two players may share a name)
  const names = players.map(
    (p, i) =>
      p.name +
      (players.findIndex((q) => q.name === p.name) !== i ? ` (${i + 1})` : ""),
  );

  const visibleRows = rows.filter((r) =>
    players.some((p) => r.text(p.stats) !== undefined),
  );

  const quoteMetrics: {
    label: string;
    pick: (s: PlayerMatchStats) => number | undefined;
  }[] = [
    { label: t("proStats.m.checkout"), pick: (s) => s.checkoutQuote },
    { label: t("proStats.m.doubleQuote"), pick: (s) => s.doubleQuote },
    { label: t("proStats.m.ownStart"), pick: (s) => s.ownStart?.quote },
    { label: t("proStats.m.breakOfThrow"), pick: (s) => s.breakOfThrow?.quote },
  ];
  const quoteData = quoteMetrics
    .filter((m) => players.some((p) => m.pick(p.stats) !== undefined))
    .map((m) => ({
      metric: m.label,
      ...Object.fromEntries(
        players.map((p, i) => [names[i], Math.round(m.pick(p.stats) ?? 0)]),
      ),
    }));

  const doubleFieldIds = [
    ...new Set(
      players.flatMap((p) => p.stats.doubleFields.map((d) => d.field)),
    ),
  ].sort((a, b) => a - b);
  const doubleData = doubleFieldIds.map((field) => ({
    field: fieldName(field, bull),
    ...Object.fromEntries(
      players.map((p, i) => {
        const d = p.stats.doubleFields.find((f) => f.field === field);
        return [names[i], d ? Math.round(d.quote) : 0];
      }),
    ),
  }));

  const series = players.map((p, i) => ({ name: names[i], color: p.color }));
  const hasThrowIn = players.some(
    (p) => !!p.stats.ownStart || !!p.stats.breakOfThrow,
  );
  const heatPlayers = players.filter((p) => p.stats.knownDarts > 0);
  const anyExact = players.some((p) => p.stats.exactRounds > 0);
  const anyPartial = players.some(
    (p) => p.stats.rounds > 0 && p.stats.exactRounds < p.stats.rounds,
  );
  /** Short quality tag below a player name; nothing at 100 % exact. */
  const quality = (s: PlayerMatchStats): string | undefined => {
    if (s.rounds === 0 || s.exactRounds === s.rounds) return undefined;
    return s.exactRounds === 0
      ? t("proStats.sumPlayer")
      : t("proStats.exactShare", {
          share: int((s.exactRounds / s.rounds) * 100),
        });
  };

  if (visibleRows.length === 0) {
    return <Text c="dimmed">{t("proStats.empty")}</Text>;
  }

  return (
    <Stack gap="lg">
      <Paper withBorder p="md">
        <Title order={4} mb="sm">
          {t("proStats.tableTitle")}
        </Title>
        <Table.ScrollContainer minWidth={320}>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th />
                {players.map((p, i) => (
                  <Table.Th key={i} ta="right">
                    {names[i]}
                    {quality(p.stats) && (
                      <Text c="dimmed" fz="xs" fw={400}>
                        {quality(p.stats)}
                      </Text>
                    )}
                  </Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {visibleRows.map((r) => {
                const nums = players.map((p) => r.num?.(p.stats));
                const defined = nums.filter(
                  (n): n is number => n !== undefined,
                );
                const best =
                  r.better && defined.length > 1
                    ? r.better === "high"
                      ? Math.max(...defined)
                      : Math.min(...defined)
                    : undefined;
                const allEqual = defined.every((n) => n === defined[0]);
                return (
                  <Table.Tr key={r.key}>
                    <Table.Td>{t(`proStats.m.${r.key}`)}</Table.Td>
                    {players.map((p, i) => (
                      <Table.Td
                        key={i}
                        ta="right"
                        ff="monospace"
                        fw={
                          best !== undefined && !allEqual && nums[i] === best
                            ? 700
                            : 400
                        }
                      >
                        {r.text(p.stats) ?? "–"}
                      </Table.Td>
                    ))}
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
        <Stack gap={2} mt="xs">
          <Text c="dimmed" fz="xs">
            {t("proStats.checkoutNote")}
          </Text>
          <Text c="dimmed" fz="xs">
            {t("proStats.consistencyNote")}
          </Text>
          {anyPartial &&
            players
              .filter(
                (p) =>
                  p.stats.exactRounds > 0 &&
                  p.stats.exactRounds < p.stats.rounds,
              )
              .map((p, i) => (
                <Text key={i} c="dimmed" fz="xs">
                  {t("proStats.basedOn", {
                    name: p.name,
                    exact: p.stats.exactRounds,
                    total: p.stats.rounds,
                  })}
                </Text>
              ))}
          {anyPartial && (
            <Text c="dimmed" fz="xs">
              {t("proStats.exactOnly")}
            </Text>
          )}
          {!hasThrowIn && (
            <Text c="dimmed" fz="xs">
              {t("proStats.throwInNote")}
            </Text>
          )}
        </Stack>
      </Paper>

      <SimpleGrid
        cols={{ base: 1, lg: quoteData.length && doubleData.length ? 2 : 1 }}
      >
        {quoteData.length > 0 && (
          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("proStats.quotesTitle")}
            </Title>
            <BarChart
              h={240}
              data={quoteData}
              dataKey="metric"
              series={series}
              barProps={NO_ANIMATION}
              withLegend={players.length > 1}
              legendProps={{ verticalAlign: "bottom" }}
              yAxisProps={{ domain: [0, 100] }}
              valueFormatter={(v) => `${v} %`}
            />
          </Paper>
        )}
        {!anyExact && players.some((p) => p.stats.rounds > 0) && (
          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("proStats.doublesTitle")}
            </Title>
            <Text c="dimmed" fz="sm">
              {t("proStats.exactOnly")}
            </Text>
          </Paper>
        )}
        {doubleData.length > 0 && (
          <Paper withBorder p="md">
            <Title order={5} mb="sm">
              {t("proStats.doublesTitle")}
            </Title>
            <BarChart
              h={240}
              data={doubleData}
              dataKey="field"
              series={series}
              barProps={NO_ANIMATION}
              withLegend={players.length > 1}
              legendProps={{ verticalAlign: "bottom" }}
              yAxisProps={{ domain: [0, 100] }}
              valueFormatter={(v) => `${v} %`}
            />
          </Paper>
        )}
      </SimpleGrid>

      {!anyExact && players.some((p) => p.stats.rounds > 0) && (
        <Paper withBorder p="md">
          <Title order={5} mb="xs">
            {t("proStats.heatTitle")}
          </Title>
          <Text c="dimmed" fz="sm">
            {t("proStats.exactOnly")}
          </Text>
        </Paper>
      )}

      {heatPlayers.length > 0 && (
        <Paper withBorder p="md">
          <Title order={5} mb="xs">
            {t("proStats.heatTitle")}
          </Title>
          <Text c="dimmed" fz="xs" mb="sm">
            {t("proStats.heatNote")}
          </Text>
          <SimpleGrid cols={{ base: 1, md: Math.min(2, heatPlayers.length) }}>
            {heatPlayers.map((p) => (
              <HeatMap
                key={p.name + p.color}
                entry={p}
                showName={players.length > 1}
              />
            ))}
          </SimpleGrid>
        </Paper>
      )}
    </Stack>
  );
};

const HeatMap = ({
  entry,
  showName,
}: {
  entry: ProStatsEntry;
  showName: boolean;
}) => {
  const { t } = useTranslation("common");
  const { heat, knownDarts } = entry.stats;
  const cells = Array.from({ length: 20 }, (_, i) => {
    const n = i + 1;
    return {
      label: String(n),
      count: heat.singles[n] + heat.doubles[n] + heat.triples[n],
      detail: `S ${heat.singles[n]} · D ${heat.doubles[n]} · T ${heat.triples[n]}`,
    };
  });
  cells.push(
    {
      label: t("proStats.outerBull"),
      count: heat.outerBull,
      detail: "25",
    },
    { label: t("proStats.bull"), count: heat.bull, detail: "50" },
    { label: t("proStats.miss"), count: heat.misses, detail: "0" },
  );
  const max = Math.max(...cells.map((c) => c.count), 1);
  return (
    <Stack gap="xs">
      {showName && (
        <Text fw={600} size="sm">
          {entry.name}
        </Text>
      )}
      <SimpleGrid cols={5} spacing={4}>
        {cells.map((c) => {
          const share = (c.count / knownDarts) * 100;
          return (
            <Tooltip
              key={c.label}
              label={`${c.label}: ${c.count} ${t("proStats.darts")} (${Math.round(share)} %) · ${c.detail}`}
            >
              <div
                style={{
                  background: `color-mix(in srgb, ${entry.color} ${Math.round((c.count / max) * 85) + 5}%, transparent)`,
                  borderRadius: 6,
                  padding: "6px 2px",
                  textAlign: "center",
                  lineHeight: 1.2,
                }}
              >
                <Text fz="xs" fw={700}>
                  {c.label}
                </Text>
                <Text fz="xs" ff="monospace">
                  {Math.round(share)} %
                </Text>
              </div>
            </Tooltip>
          );
        })}
      </SimpleGrid>
    </Stack>
  );
};

export default ProStatsPanel;
