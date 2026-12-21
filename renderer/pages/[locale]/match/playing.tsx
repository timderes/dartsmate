import { TypedText } from "@/components/match/TypedText";
import MatchIntro from "@/components/match/MatchIntro";
import type { NextPage } from "next";
import { makeStaticProperties } from "@/lib/getStatic";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  Flex,
  Grid,
  Group,
  LoadingOverlay,
  type MantineColorScheme,
  NumberFormatter,
  NumberInput,
  SegmentedControl,
  Progress,
  SimpleGrid,
  Stack,
  Text,
  Tooltip,
  darken,
  getThemeColor,
  lighten,
  rem,
  useMantineTheme,
} from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import { useLocalStorage } from "@mantine/hooks";
import { useState } from "react";
import { useRouter } from "next/router";
import { modals } from "@mantine/modals";
import { IconCrown, IconEraser, IconPlayerPlay } from "@tabler/icons-react";
import log from "electron-log/renderer";
import type { Match } from "@/types/match";
import DartboardInput from "@/components/multiplayer/DartboardInput";
import { boardTapToIntents } from "@/lib/multiplayer/boardIntents";
import OnlyControlsLayout from "@/components/layouts/OnlyControlsLayout";
import ProfileAvatar from "@/components/content/ProfileAvatar";
import { useDartGame } from "@/hooks/useDartGame";
import { useBotDriver } from "@/hooks/useBotDriver";
import { getBot } from "@/lib/bots/bots";
import saveMatchResult from "@/lib/db/matches/saveMatchResult";
import getMatchWinner from "@/lib/playing/getMatchWinner";
import { DARTBOARD_ZONES, THROWS_PER_ROUND } from "@/utils/constants";
import getFormattedName from "@/utils/misc/getFormattedName";
import SharedConfirmModalProps from "@/utils/modals/sharedConfirmModalProps";
import { useProfile } from "@/contexts/ProfileContext";
// Statistics utilities
import getFirstNineAverage from "@/lib/playing/stats/getFirstNineAverage";
import getHighestScore from "@/lib/playing/stats/getHighestScore";
import getMatchAverage from "@/lib/playing/stats/getMatchAverage";
import getScores from "@/lib/playing/stats/getScores";
import getTotalDartsThrown from "@/lib/playing/stats/getTotalDartsThrown";
import getTotalRoundScore from "@/lib/playing/stats/getTotalRoundScore";

const PlayingPage: NextPage = () => {
  const theme = useMantineTheme();
  const {
    t,
    i18n: { language: locale },
  } = useTranslation();
  const router = useRouter();
  const { refreshProfile, profile: defaultProfile } = useProfile();

  const { state, actions } = useDartGame();
  const {
    checkout,
    players,
    currentPlayerIndex,
    currentLegStartingPlayerIndex,
    matchRound,
    multiplier: scoreMultiplier,
    matchStatus,
    initialScore,
    isHydrated,
  } = state;

  const { isBotTurn, message: botMessage } = useBotDriver(state, actions);

  const [colorScheme] = useLocalStorage<MantineColorScheme>({
    key: "mantine-color-scheme-value",
  });

  // Derived state for the UI
  const scores = getScores(matchRound);
  const totalRoundScore = getTotalRoundScore(scores);

  const [inputMode, setInputMode] = useLocalStorage<
    "exact" | "board" | "total"
  >({
    key: "dartsmate-input-mode",
    defaultValue: "exact",
  });
  // Versus splash only at the very start of a fresh match, not when resuming.
  const [introDone, setIntroDone] = useState(false);
  const [totalDraft, setTotalDraft] = useState<number | string>("");

  const handleBoardTap = (
    zone: number,
    multiplier: "single" | "double" | "triple",
  ) => {
    for (const intent of boardTapToIntents(scoreMultiplier, zone, multiplier)) {
      if (intent.kind === "multiplier") actions.toggleMultiplier(intent.which);
      else if (intent.kind === "throw") actions.throwDart(intent.zone);
    }
  };

  const applyTotal = () => {
    const n = Number(totalDraft);
    if (totalDraft === "" || !Number.isFinite(n)) return;
    actions.setRoundTotal(n);
  };

  if (!isHydrated) {
    return <LoadingOverlay />;
  }

  const getCardBackgroundColor = (
    color: string,
    index: number,
  ): string | undefined => {
    if (index === currentPlayerIndex) {
      if (colorScheme === "dark") {
        return darken(getThemeColor(color, theme), 0.7);
      }

      if (colorScheme === "light") {
        return lighten(getThemeColor(color, theme), 0.7);
      }
    }

    return undefined;
  };

  const openAbortModal = () =>
    modals.openConfirmModal({
      title: t("match:modalAbortMatch:title"),
      children: <Text size="sm">{t("match:modalAbortMatch:text")}</Text>,
      labels: {
        confirm: t("match:abortMatch"),
        cancel: t("match:modalAbortMatch:cancelButton"),
      },
      onConfirm: () => {
        actions.abortMatch();
        // Persist the aborted state
        handleSaveMatch("aborted");

        void router.push(`/${locale}/match/view`);
      },
      ...SharedConfirmModalProps,
    });

  const handleFinishedMatch = (): void => {
    handleSaveMatch("finished");

    void router.push(`/${locale}/match/view`);
  };

  const handleSaveMatch = (status: Match["matchStatus"]): void => {
    saveMatchResult({
      appVersion: state.appVersion,
      createdAt: state.createdAt,
      initialScore: state.initialScore,
      matchCheckout: state.matchCheckout,
      matchStatus: status,
      players: state.players,
      updatedAt: Date.now(),
      uuid: state.uuid,
      legs: state.legs,
      sets: state.sets,
    })
      .then(() => {
        if (players.some((player) => player.uuid === defaultProfile?.uuid)) {
          void refreshProfile();
        }
      })
      .catch((err) => {
        log.error("Failed to save the match. Error:", err);
      });
  };

  return (
    <OnlyControlsLayout>
      {!introDone &&
      players.length === 2 &&
      matchRound.length === 0 &&
      players.every((p) => p.rounds.length === 0) ? (
        <MatchIntro players={players} onDone={() => setIntroDone(true)} />
      ) : null}
      <Grid gap={0}>
        <Grid.Col span={{ md: 8, xl: 9 }}>
          <Grid gap={0}>
            {players.map((player, index) => {
              const progressValue = (player.scoreLeft / initialScore) * 100;
              return (
                <Grid.Col
                  span={{
                    md: 6,
                    xl: 4,
                  }}
                  key={player.uuid}
                >
                  <Card
                    radius={0}
                    px={0}
                    pb={0}
                    m="lg"
                    bg={getCardBackgroundColor(player.color, index)}
                  >
                    {index === currentLegStartingPlayerIndex ? (
                      <Tooltip label={t("match:startingPlayer")} withArrow>
                        <Badge
                          color="teal"
                          size="sm"
                          pos="absolute"
                          right={16}
                          top={player.isWinner ? 56 : 16}
                          leftSection={<IconPlayerPlay size={14} />}
                        >
                          {t("match:startingPlayer")}
                        </Badge>
                      </Tooltip>
                    ) : undefined}
                    {getBot(player.uuid) ? (
                      <Badge
                        size="sm"
                        variant="light"
                        pos="absolute"
                        right={16}
                        top={player.isWinner ? 96 : 48}
                      >
                        {t("match:bot")}
                      </Badge>
                    ) : undefined}
                    {player.isWinner ? (
                      <Tooltip
                        label={t("match:playerWon", {
                          PLAYER_NAME: player.username,
                        })}
                        withArrow
                      >
                        <IconCrown
                          style={{
                            position: "absolute",
                            right: 16,
                            top: 16,
                          }}
                          color="gold"
                          size={32}
                        />
                      </Tooltip>
                    ) : undefined}

                    <Stack>
                      <Group px="lg">
                        <ProfileAvatar size="lg" profile={player} />
                        <Stack align="start" gap={0}>
                          <Text opacity={0.6} fz="xs">
                            {getFormattedName(player.name)}
                          </Text>
                          <Text fz="h2" fw="bold">
                            {player.username}
                          </Text>
                        </Stack>
                      </Group>

                      <Stack gap={0} ta="center">
                        <Text
                          c={player.color}
                          fw="bold"
                          px="lg"
                          fz={{ md: rem(40), lg: rem(60), xl: rem(100) }}
                        >
                          <NumberFormatter value={player.scoreLeft} />
                        </Text>
                        <Tooltip label={t("stats.avg")} withArrow>
                          <Text
                            fz="lg"
                            style={{
                              cursor: "help",
                            }}
                          >
                            <NumberFormatter
                              decimalScale={2}
                              value={getMatchAverage(players[index].rounds)}
                            />
                          </Text>
                        </Tooltip>
                      </Stack>
                      <Divider
                        label={t("routes.statistics")}
                        color={
                          index === currentPlayerIndex
                            ? player.color
                            : undefined
                        }
                      />
                      <Flex
                        direction="column"
                        tt="uppercase"
                        fz="xs"
                        px="lg"
                        opacity={0.7}
                        justify="space-between"
                      >
                        <span>
                          {t("stats.firstNineAvg")}:{" "}
                          <NumberFormatter
                            decimalScale={2}
                            defaultValue={0}
                            value={getFirstNineAverage(players[index].rounds)}
                          />
                        </span>
                        <span>
                          {t("stats.highestScore")}:{" "}
                          <NumberFormatter
                            defaultValue={0}
                            value={getHighestScore(players[index].rounds)}
                          />
                        </span>
                        <span>
                          {t("stats.dartsThrown")}:{" "}
                          {/* Fixed lazy calculation with proper utility */}
                          {getTotalDartsThrown(players[index].rounds)}
                        </span>
                        {state.legs > 1 && ( // No need to show leg count if it's a single-leg match
                          <span>
                            {t("leg", {
                              // Always use plural here
                              count: 2,
                            })}
                            : {players[index].legsWon ?? 0}
                          </span>
                        )}
                        {state.sets > 1 && (
                          <span>
                            {t("set", {
                              // Always use plural here
                              count: 2,
                            })}
                            : {players[index].setsWon ?? 0}
                          </span>
                        )}
                      </Flex>
                      <Progress
                        color={player.color}
                        radius={0}
                        value={progressValue}
                      />
                    </Stack>
                  </Card>
                </Grid.Col>
              );
            })}
          </Grid>
        </Grid.Col>
        <Grid.Col component="aside" span="auto" p="lg">
          <Stack gap="sm">
            {botMessage && (
              <Card withBorder p="sm" key={botMessage.id}>
                <Group wrap="nowrap" align="flex-start">
                  <Avatar
                    src={botMessage.bot.portrait}
                    color={botMessage.bot.color}
                    name={botMessage.bot.name}
                  />
                  <Stack gap={2}>
                    <Text fw="bold" size="sm">
                      {botMessage.bot.name}
                    </Text>
                    <TypedText text={botMessage.text} />
                  </Stack>
                </Group>
              </Card>
            )}
            <Stack
              gap="sm"
              style={
                isBotTurn ? { pointerEvents: "none", opacity: 0.55 } : undefined
              }
            >
              <SegmentedControl
                fullWidth
                value={inputMode}
                onChange={(v) =>
                  setInputMode(
                    v === "board" ? "board" : v === "total" ? "total" : "exact",
                  )
                }
                data={[
                  { value: "exact", label: t("match:input.exact") },
                  { value: "board", label: t("match:input.board") },
                  { value: "total", label: t("match:input.total") },
                ]}
              />
              {inputMode === "exact" && (
                <SimpleGrid
                  cols={{
                    xs: 4,
                    lg: 3,
                  }}
                >
                  {DARTBOARD_ZONES.map((zone) => (
                    <Button
                      onClick={() => actions.throwDart(zone)}
                      variant="default"
                      key={zone}
                    >
                      {zone}
                    </Button>
                  ))}
                </SimpleGrid>
              )}
              {inputMode === "board" && (
                <DartboardInput
                  disabled={matchRound.length >= THROWS_PER_ROUND}
                  onTap={handleBoardTap}
                />
              )}
              {inputMode === "total" && (
                <Stack gap="xs">
                  <NumberInput
                    min={0}
                    max={180}
                    allowDecimal={false}
                    value={totalDraft}
                    onChange={setTotalDraft}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") applyTotal();
                    }}
                    label={t("match:input.totalLabel")}
                    description={t("match:input.totalHint")}
                  />
                  <Button variant="default" onClick={applyTotal}>
                    {t("match:input.apply")}
                  </Button>
                </Stack>
              )}
              <Text
                fz={{ md: rem(40), lg: rem(40), xl: rem(80) }}
                ta="center"
                fw="bold"
              >
                <NumberFormatter value={totalRoundScore} />
              </Text>
              <Group justify="center">
                {Array.from({ length: THROWS_PER_ROUND }, (_, index) => {
                  const thrownScore = scores[index];
                  const completedThrows = scores.length;

                  // Place the checkout options in the remaining slots
                  const checkoutIndex = index - completedThrows;
                  const checkoutOption = checkout?.[checkoutIndex] ?? undefined;
                  const {
                    isTriple,
                    isDouble,
                    dartboardZone: scoreZone,
                  } = matchRound[index] ?? {};

                  // Format the displayed score based on multiplier
                  const displayScore = isTriple
                    ? `T${scoreZone}`
                    : isDouble
                      ? `D${scoreZone}`
                      : thrownScore;

                  return (
                    <Flex align="center" h={60} key={index}>
                      {thrownScore ? (
                        <Text opacity={0.5}>{displayScore}</Text>
                      ) : checkoutOption ? (
                        <Badge autoContrast size="xl" radius="xs">
                          {checkoutOption}
                        </Badge>
                      ) : (
                        <Text opacity={0.5}>-</Text>
                      )}
                    </Flex>
                  );
                })}
              </Group>
              <SimpleGrid cols={inputMode === "exact" ? 3 : 1}>
                {inputMode === "exact" && (
                  <>
                    <Button
                      onClick={() => actions.toggleMultiplier("double")}
                      variant={scoreMultiplier.double ? undefined : "default"}
                    >
                      {t("match:multipliers.double")}
                    </Button>
                    <Button
                      onClick={() => actions.toggleMultiplier("triple")}
                      variant={scoreMultiplier.triple ? undefined : "default"}
                    >
                      {t("match:multipliers.triple")}
                    </Button>
                  </>
                )}
                <Tooltip label={t("match:removeThrows")} withArrow>
                  <Button
                    disabled={matchRound.length === 0}
                    onClick={() => actions.undoThrow()}
                    variant="default"
                  >
                    <IconEraser />
                  </Button>
                </Tooltip>
              </SimpleGrid>
              <Button
                disabled={matchStatus === "finished"}
                onClick={() => actions.nextTurn()}
              >
                {t("match:nextPlayer")}
              </Button>
              <Divider />
              {getMatchWinner(state) ? (
                <Button onClick={() => handleFinishedMatch()}>
                  {t("match:closeFinishedMatch")}
                </Button>
              ) : (
                <Button onClick={() => openAbortModal()}>
                  {t("match:abortMatch")}
                </Button>
              )}
            </Stack>
          </Stack>
        </Grid.Col>
      </Grid>
    </OnlyControlsLayout>
  );
};

export default PlayingPage;

export const getStaticProps = makeStaticProperties([
  "common",
  "match",
  "multiplayer",
]);

export { getStaticPaths } from "@/lib/getStatic";
