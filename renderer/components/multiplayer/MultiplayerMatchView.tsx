import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Group,
  NumberFormatter,
  Progress,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Text,
} from "@mantine/core";
import { IconEraser } from "@tabler/icons-react";
import { useTranslation } from "next-i18next/pages";
import DartboardInput from "./DartboardInput";
import { boardTapToIntents } from "@/lib/multiplayer/boardIntents";
import CameraPanel, { type CameraControls } from "./CameraPanel";
import type { Intent, MatchSnapshot } from "@/lib/multiplayer/protocol";
import { DARTBOARD_ZONES, THROWS_PER_ROUND } from "@/utils/constants";

type MultiplayerMatchViewProps = {
  snapshot: MatchSnapshot;
  myUuid: string;
  onIntent: (intent: Intent) => void;
  /** True while the connection is down or the opponent is gone: no input possible. */
  locked?: boolean;
  onLeave: () => void;
  camera?: Omit<CameraControls, "myTurn" | "myName" | "opponentName">;
};

/** Shows the match for host and guest alike. Only the player on turn gets input buttons. */
const MultiplayerMatchView = ({
  snapshot,
  myUuid,
  onIntent,
  locked = false,
  onLeave,
  camera,
}: MultiplayerMatchViewProps) => {
  const { t } = useTranslation();
  const current = snapshot.players[snapshot.currentPlayerIndex];
  const finished = snapshot.matchStatus === "finished";
  const isMyTurn = !finished && !locked && current?.uuid === myUuid;
  const [mode, setMode] = useState<"exact" | "board">("exact");
  const me = snapshot.players.find((p) => p.uuid === myUuid);
  const opponent = snapshot.players.find((p) => p.uuid !== myUuid);
  const winner = snapshot.players.find((p) => p.isWinner);

  return (
    <Group align="flex-start" wrap="nowrap">
      <Stack style={{ flex: 1 }}>
        <SimpleGrid cols={{ base: 1, md: 2 }}>
          {snapshot.players.map((player, index) => {
            const active = index === snapshot.currentPlayerIndex && !finished;
            return (
              <Card
                key={player.uuid}
                withBorder
                style={{
                  borderColor: active
                    ? `var(--mantine-color-${player.color}-filled)`
                    : undefined,
                  borderWidth: active ? 2 : 1,
                  opacity: active || finished ? 1 : 0.6,
                  transition: "opacity 200ms, border-color 200ms",
                }}
              >
                <Group justify="space-between">
                  <Text fw="bold" fz="xl">
                    {player.username}
                  </Text>
                  {active && (
                    <Badge color={player.color}>
                      {player.uuid === myUuid
                        ? t("multiplayer:match.yourTurn")
                        : t("multiplayer:match.waitingFor", {
                            NAME: player.username,
                          })}
                    </Badge>
                  )}
                </Group>
                <Text c={player.color} fw="bold" fz={64} ta="center">
                  <NumberFormatter value={player.scoreLeft} />
                </Text>
                <Progress
                  color={player.color}
                  value={(player.scoreLeft / snapshot.initialScore) * 100}
                />
                {snapshot.legs > 1 && (
                  <Text fz="xs" mt="xs">
                    {t("leg", { count: 2 })}: {player.legsWon}
                  </Text>
                )}
              </Card>
            );
          })}
        </SimpleGrid>

        {finished ? (
          <Text fw="bold" ta="center">
            {t("multiplayer:match.finished")}
            {winner ? `: ${winner.username}` : ""}
          </Text>
        ) : (
          <Stack gap="xs">
            <Group justify="center" mih={40}>
              {Array.from({ length: THROWS_PER_ROUND }, (_, i) => (
                <Text key={i} opacity={0.6}>
                  {snapshot.matchRound[i]?.score ?? "-"}
                </Text>
              ))}
            </Group>
            <SegmentedControl
              value={mode}
              onChange={(v) => setMode(v === "board" ? "board" : "exact")}
              data={[
                { value: "exact", label: t("multiplayer:input.exact") },
                { value: "board", label: t("multiplayer:input.board") },
              ]}
            />
            {mode === "board" ? (
              <DartboardInput
                disabled={!isMyTurn}
                onTap={(zone, multiplier) => {
                  for (const intent of boardTapToIntents(
                    snapshot.multiplier,
                    zone,
                    multiplier,
                  )) {
                    onIntent(intent);
                  }
                }}
              />
            ) : (
              <>
                <SimpleGrid cols={{ base: 4, lg: 7 }}>
                  {DARTBOARD_ZONES.map((zone) => (
                    <Button
                      key={zone}
                      variant="default"
                      disabled={!isMyTurn}
                      onClick={() => onIntent({ kind: "throw", zone })}
                    >
                      {zone}
                    </Button>
                  ))}
                </SimpleGrid>
                <SimpleGrid cols={3}>
                  <Button
                    disabled={!isMyTurn}
                    variant={snapshot.multiplier.double ? undefined : "default"}
                    onClick={() =>
                      onIntent({ kind: "multiplier", which: "double" })
                    }
                  >
                    {t("match:multipliers.double")}
                  </Button>
                  <Button
                    disabled={!isMyTurn}
                    variant={snapshot.multiplier.triple ? undefined : "default"}
                    onClick={() =>
                      onIntent({ kind: "multiplier", which: "triple" })
                    }
                  >
                    {t("match:multipliers.triple")}
                  </Button>
                  <Button
                    disabled={!isMyTurn || snapshot.matchRound.length === 0}
                    variant="default"
                    aria-label={t("match:removeThrows")}
                    onClick={() => onIntent({ kind: "undo" })}
                  >
                    <IconEraser />
                  </Button>
                </SimpleGrid>
              </>
            )}
            <Button
              disabled={!isMyTurn}
              onClick={() => onIntent({ kind: "nextTurn" })}
            >
              {t("match:nextPlayer")}
            </Button>
          </Stack>
        )}
        <Button variant="subtle" color="gray" onClick={onLeave}>
          {t("multiplayer:match.leave")}
        </Button>
      </Stack>
      {camera && (
        <CameraPanel
          {...camera}
          myTurn={current?.uuid === myUuid}
          myName={me?.username ?? ""}
          opponentName={opponent?.username ?? ""}
        />
      )}
    </Group>
  );
};

export default MultiplayerMatchView;
