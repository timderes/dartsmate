import { TypedText } from "@/components/match/TypedText";
import MatchIntro from "@/components/match/MatchIntro";
import classes from "@/components/match/PlayingLayout.module.css";
import type { NextPage } from "next";
import { makeStaticProperties } from "@/lib/getStatic";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Group,
  LoadingOverlay,
  NumberFormatter,
  NumberInput,
  SegmentedControl,
  Progress,
  Stack,
  Text,
  Tooltip,
  getThemeColor,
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

  const activePlayer = players[currentPlayerIndex];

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
      <div className={classes.root}>
        <div className={classes.top}>
          {activePlayer ? (
            <div
              className={classes.active}
              key={activePlayer.uuid}
              style={
                {
                  "--pc": getThemeColor(activePlayer.color, theme),
                } as React.CSSProperties
              }
            >
              <Group wrap="nowrap" gap="sm">
                <ProfileAvatar size="lg" profile={activePlayer} />
                <Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
                  <Text opacity={0.6} fz="xs" truncate>
                    {getFormattedName(activePlayer.name)}
                  </Text>
                  <Text fz="h3" fw="bold" truncate>
                    {activePlayer.username}
                  </Text>
                </Stack>
                {activePlayer.isWinner ? (
                  <IconCrown color="gold" size={28} />
                ) : null}
                {getBot(activePlayer.uuid) ? (
                  <Badge size="sm" variant="light">
                    {t("match:bot")}
                  </Badge>
                ) : null}
                {currentPlayerIndex === currentLegStartingPlayerIndex ? (
                  <Tooltip label={t("match:startingPlayer")} withArrow>
                    <Badge
                      color="teal"
                      size="sm"
                      leftSection={<IconPlayerPlay size={12} />}
                    >
                      {t("match:startingPlayer")}
                    </Badge>
                  </Tooltip>
                ) : null}
              </Group>

              <div className={classes.score}>
                <NumberFormatter value={activePlayer.scoreLeft} />
              </div>

              <Group justify="center" gap="xl">
                <Tooltip label={t("stats.avg")} withArrow>
                  <Text fz="lg" style={{ cursor: "help" }}>
                    Ø{" "}
                    <NumberFormatter
                      decimalScale={2}
                      value={getMatchAverage(activePlayer.rounds)}
                    />
                  </Text>
                </Tooltip>
                <Text fz="lg" fw="bold">
                  <NumberFormatter value={totalRoundScore} />
                </Text>
              </Group>

              <div className={classes.darts}>
                {Array.from({ length: THROWS_PER_ROUND }, (_, index) => {
                  const thrownScore = scores[index];
                  const checkoutOption =
                    checkout?.[index - scores.length] ?? undefined;
                  const {
                    isTriple,
                    isDouble,
                    dartboardZone: scoreZone,
                  } = matchRound[index] ?? {};
                  const displayScore = isTriple
                    ? `T${scoreZone}`
                    : isDouble
                      ? `D${scoreZone}`
                      : thrownScore;
                  const hit = thrownScore !== undefined;
                  return (
                    <div
                      key={index}
                      className={`${classes.dart} ${hit ? classes.dartHit : ""}`}
                    >
                      {hit ? (
                        <Text fw={500}>{displayScore}</Text>
                      ) : checkoutOption ? (
                        <Badge autoContrast size="lg" radius="xs">
                          {checkoutOption}
                        </Badge>
                      ) : (
                        <Text>–</Text>
                      )}
                    </div>
                  );
                })}
              </div>

              <Progress
                color={activePlayer.color}
                radius="xl"
                size="sm"
                value={(activePlayer.scoreLeft / initialScore) * 100}
              />
              <Text fz="xs" opacity={0.65} ta="center" tt="uppercase">
                {t("stats.firstNineAvg")}:{" "}
                <NumberFormatter
                  decimalScale={2}
                  defaultValue={0}
                  value={getFirstNineAverage(activePlayer.rounds)}
                />
                {" · "}
                {t("stats.highestScore")}:{" "}
                {getHighestScore(activePlayer.rounds)}
                {" · "}
                {t("stats.dartsThrown")}:{" "}
                {getTotalDartsThrown(activePlayer.rounds)}
                {state.legs > 1
                  ? ` · ${t("leg", { count: 2 })}: ${activePlayer.legsWon ?? 0}`
                  : ""}
                {state.sets > 1
                  ? ` · ${t("set", { count: 2 })}: ${activePlayer.setsWon ?? 0}`
                  : ""}
              </Text>
            </div>
          ) : null}

          <div className={classes.side}>
            {players.map((player, index) =>
              index === currentPlayerIndex ? null : (
                <div key={player.uuid} className={classes.compact}>
                  <ProfileAvatar size="md" profile={player} />
                  <Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
                    <Text fw={500} truncate>
                      {player.username}
                      {getBot(player.uuid) ? (
                        <Badge ml={6} size="xs" variant="light">
                          {t("match:bot")}
                        </Badge>
                      ) : null}
                    </Text>
                    <Text fz="xs" opacity={0.6}>
                      Ø{" "}
                      <NumberFormatter
                        decimalScale={1}
                        value={getMatchAverage(player.rounds)}
                      />
                      {state.legs > 1
                        ? ` · ${t("leg", { count: 2 })}: ${player.legsWon ?? 0}`
                        : ""}
                    </Text>
                  </Stack>
                  {player.isWinner ? (
                    <IconCrown color="gold" size={22} />
                  ) : null}
                  <Text fz={28} fw="bold" c={player.color}>
                    <NumberFormatter value={player.scoreLeft} />
                  </Text>
                </div>
              ),
            )}
            {botMessage && (
              <Card withBorder p="sm" key={botMessage.id} className="dm-enter">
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
          </div>
        </div>

        <div
          className={classes.bar}
          style={
            isBotTurn ? { pointerEvents: "none", opacity: 0.55 } : undefined
          }
        >
          <div className={classes.controls}>
            <SegmentedControl
              size="xs"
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
              <>
                <Button
                  size="xs"
                  onClick={() => actions.toggleMultiplier("double")}
                  variant={scoreMultiplier.double ? undefined : "default"}
                >
                  {t("match:multipliers.double")}
                </Button>
                <Button
                  size="xs"
                  onClick={() => actions.toggleMultiplier("triple")}
                  variant={scoreMultiplier.triple ? undefined : "default"}
                >
                  {t("match:multipliers.triple")}
                </Button>
              </>
            )}
            <Tooltip label={t("match:removeThrows")} withArrow>
              <Button
                size="xs"
                disabled={matchRound.length === 0}
                onClick={() => actions.undoThrow()}
                variant="default"
              >
                <IconEraser size={16} />
              </Button>
            </Tooltip>
            <div className={classes.spacer} />
            <Button
              size="xs"
              disabled={matchStatus === "finished"}
              onClick={() => actions.nextTurn()}
            >
              {t("match:nextPlayer")}
            </Button>
            {getMatchWinner(state) ? (
              <Button size="xs" onClick={() => handleFinishedMatch()}>
                {t("match:closeFinishedMatch")}
              </Button>
            ) : (
              <Button
                size="xs"
                variant="default"
                onClick={() => openAbortModal()}
              >
                {t("match:abortMatch")}
              </Button>
            )}
          </div>
          {inputMode === "exact" && (
            <div className={classes.zones}>
              {DARTBOARD_ZONES.map((zone) => (
                <Button
                  size="compact-md"
                  onClick={() => actions.throwDart(zone)}
                  variant="default"
                  key={zone}
                >
                  {zone}
                </Button>
              ))}
            </div>
          )}
          {inputMode === "board" && (
            <div className={classes.board}>
              <DartboardInput
                disabled={matchRound.length >= THROWS_PER_ROUND}
                onTap={handleBoardTap}
              />
            </div>
          )}
          {inputMode === "total" && (
            <Group align="flex-end" gap="xs">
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
            </Group>
          )}
        </div>
      </div>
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
