import type { NextPage } from "next";
import { useTranslation } from "next-i18next/pages";
import { SankeyChart, type SankeyChartData } from "@mantine/charts";
import type { Match } from "@/types/match";
import ProfileAvatar from "@/components/content/ProfileAvatar";
import DefaultLayout from "@/components/layouts/Default";
import { makeStaticProperties } from "@/lib/getStatic";
import getHighestScore from "@/lib/playing/stats/getHighestScore";
import getNumberOfRoundsAboveThreshold from "@/lib/playing/stats/getScoresAbove";
import getMatchAverage from "@/lib/playing/stats/getMatchAverage";
import { getLocaleDate } from "@/utils/misc/getLocalDate";
import getCategorizedThrows from "@/lib/playing/stats/getCategorizedThrows";
import { useSessionStorage } from "@mantine/hooks";
import FadeIn from "@/components/motion/FadeIn";
import {
  MatchStatsPanels,
  ThrowList,
} from "@/components/statistics/MatchStatsPanels";
import {
  Container,
  Group,
  NumberFormatter,
  Table,
  Text,
  Tabs,
  Title,
  Tooltip,
} from "@mantine/core";
import {
  IconChartHistogram,
  IconCrown,
  IconListNumbers,
  IconTargetArrow,
  IconUsers,
} from "@tabler/icons-react";

const ViewMatchPage: NextPage = () => {
  const {
    t,
    i18n: { language: locale },
  } = useTranslation();

  const [matchData] = useSessionStorage<Match>({
    key: "currentMatch",
    defaultValue: undefined,
  });

  if (!matchData) {
    return (
      <DefaultLayout withNavbarOpen>
        {t("results:errorNoMatchData")}
      </DefaultLayout>
    );
  }

  const renderTableRows = matchData.players
    .sort((a, b) => a.scoreLeft - b.scoreLeft)
    .map((player, _idx) => (
      <Table.Tr key={player.uuid}>
        <Table.Td ta="center">
          {_idx === 0 ? (
            <Tooltip
              label={t("match:playerWon", {
                PLAYER_NAME: player.username,
              })}
              withArrow
            >
              <IconCrown color="gold" />
            </Tooltip>
          ) : (
            `${_idx + 1}.`
          )}
        </Table.Td>
        <Table.Td>
          <Group>
            <ProfileAvatar profile={player} />
            {player.username}
          </Group>
        </Table.Td>
        <Table.Td>{player.scoreLeft}</Table.Td>
        <Table.Td>
          <NumberFormatter
            value={getMatchAverage(player.rounds)}
            decimalScale={2}
            decimalSeparator={Intl.NumberFormat(locale).format(1.1).charAt(1)}
          />
        </Table.Td>
        <Table.Td>
          <NumberFormatter value={getHighestScore(player.rounds)} />
        </Table.Td>
        <Table.Td>
          <NumberFormatter
            value={getNumberOfRoundsAboveThreshold(player.rounds, 180)}
          />
        </Table.Td>
        <Table.Td>
          <NumberFormatter
            value={getNumberOfRoundsAboveThreshold(player.rounds, 120)}
          />
        </Table.Td>
        <Table.Td>
          <NumberFormatter
            value={getNumberOfRoundsAboveThreshold(player.rounds, 100)}
          />
        </Table.Td>
        <Table.Td>
          <NumberFormatter
            value={getNumberOfRoundsAboveThreshold(player.rounds, 80)}
          />
        </Table.Td>
      </Table.Tr>
    ));

  return (
    <DefaultLayout withNavbarOpen>
      <Title>
        {t("results:title", {
          gameMode: `${matchData.initialScore}-${matchData.matchCheckout}`,
          playerAmount: matchData.players.length,
          count: matchData.players.length,
        })}
      </Title>
      <Text opacity={0.8}>{getLocaleDate(matchData.createdAt)}</Text>
      <Tabs defaultValue="result">
        <Tabs.List>
          <Tabs.Tab leftSection={<IconListNumbers />} value="result">
            {t("results:tabs.title.result")}
          </Tabs.Tab>
          <Tabs.Tab leftSection={<IconChartHistogram />} value="charts">
            {t("results:tabs.title.charts")}
          </Tabs.Tab>
          <Tabs.Tab leftSection={<IconTargetArrow />} value="throws">
            {t("results:tabs.title.throws")}
          </Tabs.Tab>
          <Tabs.Tab leftSection={<IconUsers />} value="playerStats">
            {t("results:tabs.title.playerStats")}
          </Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="result">
          <Table striped highlightOnHover withColumnBorders>
            <Table.Thead>
              <Table.Tr>
                <Table.Th ta="center">#</Table.Th>
                <Table.Th>{t("lobby:title.players")}</Table.Th>
                <Table.Th>{t("stats.scoreLeft")}</Table.Th>
                <Table.Th>{t("stats.avg")}</Table.Th>
                <Table.Th>{t("stats.highestScore")}</Table.Th>
                <Table.Th>{t("stats.180s")}</Table.Th>
                <Table.Th>120+</Table.Th>
                <Table.Th>100+</Table.Th>
                <Table.Th>80+</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>{renderTableRows}</Table.Tbody>
          </Table>
        </Tabs.Panel>
        <Tabs.Panel value="charts">
          <FadeIn>
            <MatchStatsPanels matchData={matchData} />
          </FadeIn>
        </Tabs.Panel>
        <Tabs.Panel value="throws">
          <ThrowList matchData={matchData} />
        </Tabs.Panel>
        <Tabs.Panel value="playerStats">
          <Tabs defaultValue={matchData.players[0].uuid} orientation="vertical">
            <Tabs.List>
              {matchData.players.map((player) => (
                <Tabs.Tab key={player.uuid} value={player.uuid}>
                  {player.username}
                </Tabs.Tab>
              ))}
            </Tabs.List>
            {matchData.players.map((player) => {
              const categorizedThrows = getCategorizedThrows(player.rounds);
              const hitCount =
                categorizedThrows.normals +
                categorizedThrows.doubles +
                categorizedThrows.triples;

              const links = [
                { source: 0, target: 1, value: categorizedThrows.missed },
                { source: 0, target: 2, value: hitCount },
                { source: 2, target: 3, value: categorizedThrows.normals },
                { source: 2, target: 4, value: categorizedThrows.doubles },
                { source: 2, target: 5, value: categorizedThrows.triples },
              ].filter(
                (link) =>
                  // Filter out links with zero value to avoid breaking the chart
                  link.value > 0,
              );

              const data: SankeyChartData = {
                nodes: [
                  { name: t("stats.dartsThrown") },
                  { name: t("stats.missed") },
                  { name: t("stats.hit") },
                  { name: t("stats.singles") },
                  { name: t("stats.doubles") },
                  { name: t("stats.triples") },
                ],
                links,
              };

              return (
                <Tabs.Panel key={player.uuid} value={player.uuid}>
                  <Container fluid py="md">
                    <SankeyChart
                      data={data}
                      linkOpacity={0.6}
                      withTooltip={false}
                      sankeyProps={{
                        align: "left",
                      }}
                    />
                  </Container>
                </Tabs.Panel>
              );
            })}
          </Tabs>
        </Tabs.Panel>
      </Tabs>
    </DefaultLayout>
  );
};

export default ViewMatchPage;

export const getStaticProps = makeStaticProperties([
  "common",
  "lobby",
  "match",
  "results",
]);

export { getStaticPaths } from "@/lib/getStatic";
