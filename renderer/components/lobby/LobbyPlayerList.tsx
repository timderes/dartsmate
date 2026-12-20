import useLobby from "@/hooks/useLobby";
import {
  Button,
  Drawer,
  EmptyState,
  Group,
  ScrollArea,
  Stack,
  Title,
} from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import LobbyPlayerEntry from "./LobbyPlayerEntry";
import { IconUserQuestion } from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";
import useGetAllProfiles from "@/hooks/getAllProfiles";
import { BOTS, difficultyOf } from "@/lib/bots/bots";
import { botToProfile } from "@/lib/bots/botProfile";

const LobbyPlayerList = (): React.JSX.Element => {
  const { t, i18n } = useTranslation(["common"]);
  const { state: lobbyState } = useLobby();
  const [opened, { open, close }] = useDisclosure(false);

  const countryName = (iso: string): string =>
    new Intl.DisplayNames([i18n.language], { type: "region" }).of(iso) ?? iso;

  const profiles = useGetAllProfiles();

  const availableProfiles =
    profiles?.filter(
      (profile) =>
        !lobbyState.players.some((player) => player.uuid === profile.uuid),
    ) ?? [];

  return (
    <>
      <Drawer opened={opened} onClose={close} title={t("lobby:addPlayer")}>
        <ScrollArea pr="xl" h="auto">
          <Stack>
            <Button
              onClick={() => console.info("Create guest player button clicked")}
            >
              {t("lobby:createGuestPlayer")}
            </Button>
            {availableProfiles?.map((guestPlayer) => {
              if (lobbyState.players.some((p) => p.uuid === guestPlayer.uuid))
                return;

              return (
                <div key={guestPlayer.uuid}>
                  <LobbyPlayerEntry profile={guestPlayer} />
                </div>
              );
            })}
            <Title order={4} mt="md">
              {t("lobby:bots.title")}
            </Title>
            {BOTS.map((bot) => (
              <div key={bot.id}>
                <LobbyPlayerEntry
                  profile={botToProfile(bot)}
                  subtitle={`Ø ${bot.rating} · ${t(`lobby:bots.difficulty.${difficultyOf(bot.rating)}`)} · ${countryName(bot.country)} · ${bot.tagline}`}
                />
              </div>
            ))}
          </Stack>
        </ScrollArea>
      </Drawer>

      <Stack gap="lg">
        <Group>
          <Title>{t("lobby:title.players")}</Title>
          <Button ml="auto" size="xs" onClick={open}>
            {t("lobby:addPlayer")}
          </Button>
        </Group>
        {lobbyState.players.map((player) => (
          <div key={player.uuid}>
            <LobbyPlayerEntry profile={player} />
          </div>
        ))}
        {lobbyState.players.length === 0 ? (
          <EmptyState
            icon={<IconUserQuestion size={64} opacity={0.6} />}
            title={t("lobby:emptyLobbyState.title")}
            description={t("lobby:emptyLobbyState.text")}
          />
        ) : undefined}
      </Stack>
    </>
  );
};

export default LobbyPlayerList;
