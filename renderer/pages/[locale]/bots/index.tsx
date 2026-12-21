import { useEffect, useMemo, useState } from "react";
import { Grid, Stack, Text, Title } from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import { makeStaticProperties } from "@/lib/getStatic";
import DefaultLayout from "@/components/layouts/Default";
import FadeIn from "@/components/motion/FadeIn";
import BotGrid from "@/components/lobby/BotGrid";
import LobbySettings from "@/components/lobby/LobbySettings";
import useLobby from "@/hooks/useLobby";
import useDefaultProfile from "@/hooks/getDefaultProfile";
import getAllMatchesFromDatabase from "@/lib/db/matches/getAllMatches";
import { BOTS } from "@/lib/bots/bots";
import BotProfilePanel from "@/components/bots/BotProfilePanel";
import BotsOverviewBar from "@/components/bots/BotsOverviewBar";
import {
  computeAllBotRecords,
  computeBotsOverview,
  type BotRecord,
} from "@/lib/bots/botRecords";
import { botToProfile } from "@/lib/bots/botProfile";

const BotsContent = (): React.JSX.Element => {
  const { t } = useTranslation(["common", "lobby"]);
  const { dispatch } = useLobby();
  const human = useDefaultProfile();
  const [selectedId, setSelectedId] = useState<string>();
  const [records, setRecords] = useState<Record<string, BotRecord>>({});
  const bot = BOTS.find((b) => b.id === selectedId);

  // The lobby always holds exactly the human and the chosen bot on this page.
  useEffect(() => {
    dispatch({ type: "RESET_PLAYERS" });
    if (!bot || !human) return;
    dispatch({ type: "ADD_PLAYER", payload: { player: human } });
    dispatch({ type: "ADD_PLAYER", payload: { player: botToProfile(bot) } });
  }, [bot, human, dispatch]);

  useEffect(() => {
    if (!human) return;
    let cancelled = false;
    getAllMatchesFromDatabase()
      .then((matches) => {
        if (!cancelled)
          setRecords(computeAllBotRecords(matches, human.uuid, BOTS));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [human]);

  const overview = useMemo(() => computeBotsOverview(BOTS, records), [records]);

  return (
    <Grid gap="xs" p="xs">
      <Grid.Col span="auto">
        <Stack gap="md">
          <Title>{t("common:routes.bots")}</Title>
          <BotsOverviewBar overview={overview} />
          <BotGrid
            records={records}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </Stack>
      </Grid.Col>
      <Grid.Col span={{ base: 5, xl: 4 }}>
        {bot ? (
          <Stack gap="md" key={bot.id}>
            <BotProfilePanel bot={bot} record={records[bot.id]} />
            <FadeIn delay={120}>
              <LobbySettings />
            </FadeIn>
          </Stack>
        ) : (
          <Text c="dimmed" mt="xl">
            {t("lobby:bots.pick")}
          </Text>
        )}
      </Grid.Col>
    </Grid>
  );
};

const BotsPage = (): React.JSX.Element => (
  <DefaultLayout withNavbarOpen={false}>
    <BotsContent />
  </DefaultLayout>
);

export default BotsPage;

export const getStaticProps = makeStaticProperties(["common", "lobby"]);

export { getStaticPaths } from "@/lib/getStatic";
