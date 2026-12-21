import { useEffect, useState } from "react";
import { Avatar, Grid, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import { makeStaticProperties } from "@/lib/getStatic";
import DefaultLayout from "@/components/layouts/Default";
import FadeIn from "@/components/motion/FadeIn";
import BotGrid from "@/components/lobby/BotGrid";
import LobbySettings from "@/components/lobby/LobbySettings";
import useLobby from "@/hooks/useLobby";
import useDefaultProfile from "@/hooks/getDefaultProfile";
import getAllMatchesFromDatabase from "@/lib/db/matches/getAllMatches";
import { BOTS, difficultyOf } from "@/lib/bots/bots";
import { botToProfile } from "@/lib/bots/botProfile";
import { computeHeadToHead } from "@/lib/bots/director";
import type { HeadToHead } from "@/lib/bots/types";

const BotsContent = (): React.JSX.Element => {
  const { t, i18n } = useTranslation(["common", "lobby"]);
  const { dispatch } = useLobby();
  const human = useDefaultProfile();
  const [selectedId, setSelectedId] = useState<string>();
  const [history, setHistory] = useState<HeadToHead>();
  const bot = BOTS.find((b) => b.id === selectedId);

  // The lobby always holds exactly the human and the chosen bot on this page.
  useEffect(() => {
    dispatch({ type: "RESET_PLAYERS" });
    if (!bot || !human) return;
    dispatch({ type: "ADD_PLAYER", payload: { player: human } });
    dispatch({ type: "ADD_PLAYER", payload: { player: botToProfile(bot) } });
  }, [bot, human, dispatch]);

  useEffect(() => {
    setHistory(undefined);
    if (!bot || !human) return;
    let cancelled = false;
    getAllMatchesFromDatabase()
      .then((matches) => {
        if (!cancelled)
          setHistory(computeHeadToHead(matches, bot.id, human.uuid));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [bot, human]);

  const countryName = (iso: string): string =>
    new Intl.DisplayNames([i18n.language], { type: "region" }).of(iso) ?? iso;

  return (
    <Grid gap="xs" p="xs">
      <Grid.Col span="auto">
        <Stack gap="md">
          <Title>{t("common:routes.bots")}</Title>
          <BotGrid selectedId={selectedId} onSelect={setSelectedId} />
        </Stack>
      </Grid.Col>
      <Grid.Col span={{ base: 5, xl: 4 }}>
        {bot ? (
          <Stack gap="md" key={bot.id}>
            <FadeIn>
              <Paper withBorder p="md" radius="md">
                <Group wrap="nowrap">
                  <Avatar src={bot.portrait} size={64} />
                  <div>
                    <Text fw={500}>{bot.name}</Text>
                    <Text size="xs" c="dimmed">
                      {countryName(bot.country)} · Ø {bot.rating} ·{" "}
                      {t(`lobby:bots.difficulty.${difficultyOf(bot.rating)}`)}
                    </Text>
                  </div>
                </Group>
                <Text size="sm" mt="sm">
                  {bot.tagline}
                </Text>
                <Text size="xs" c="dimmed" mt="xs">
                  {history && history.played > 0
                    ? t("lobby:bots.record", {
                        WINS: history.playerWins,
                        LOSSES: history.botWins,
                      })
                    : t("lobby:bots.firstMeeting")}
                </Text>
              </Paper>
            </FadeIn>
            <LobbySettings />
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
