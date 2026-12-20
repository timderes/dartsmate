import { useEffect, useRef } from "react";
import { Alert, Badge, Button, Card, Group, Stack, Text } from "@mantine/core";
import { IconVideoOff } from "@tabler/icons-react";
import { useTranslation } from "next-i18next/pages";

export type CameraControls = {
  localStream?: MediaStream;
  remoteStream?: MediaStream;
  error: boolean;
  /** True while it is my turn: my tile is the big one. */
  myTurn: boolean;
  myName: string;
  opponentName: string;
  onStart: () => void;
  onStop: () => void;
};

const tileStyle = (active: boolean) => ({
  borderWidth: active ? 2 : 1,
  borderColor: active ? "var(--mantine-primary-color-filled)" : undefined,
  transition: "border-color 200ms",
});

const Video = ({
  stream,
  muted,
  height,
}: {
  stream?: MediaStream;
  muted?: boolean;
  height: number;
}) => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream ?? null;
  }, [stream]);
  return stream ? (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={muted}
      style={{
        width: "100%",
        height,
        objectFit: "cover",
        borderRadius: 8,
        display: "block",
      }}
    />
  ) : (
    <Group
      justify="center"
      align="center"
      style={{
        height,
        borderRadius: 8,
        background: "var(--mantine-color-default-hover)",
      }}
    >
      <IconVideoOff opacity={0.5} />
    </Group>
  );
};

/** Opt-in camera tiles: the opponent on top, yourself below with a visible "camera on" mark. */
const CameraPanel = ({
  localStream,
  remoteStream,
  error,
  myTurn,
  myName,
  opponentName,
  onStart,
  onStop,
}: CameraControls) => {
  const { t } = useTranslation();
  const remoteTile = (
    <Card withBorder p="xs" style={tileStyle(!myTurn)}>
      <Video stream={remoteStream} height={myTurn ? 70 : 170} />
      <Group justify="space-between" mt={4}>
        <Text fz="xs" fw={myTurn ? undefined : "bold"}>
          {opponentName}
        </Text>
        <Text fz="xs" c="dimmed">
          {remoteStream
            ? t("multiplayer:camera.live")
            : t("multiplayer:camera.opponentOff")}
        </Text>
      </Group>
    </Card>
  );
  const localTile = (
    <Card withBorder p="xs" style={tileStyle(myTurn)}>
      <Video stream={localStream} height={myTurn ? 170 : 70} muted />
      <Group justify="space-between" mt={4}>
        <Text fz="xs" fw={myTurn ? "bold" : undefined}>
          {myName}
        </Text>
        {localStream && (
          <Badge color="red" size="xs">
            {t("multiplayer:camera.on")}
          </Badge>
        )}
      </Group>
      <Button
        mt={4}
        size="compact-xs"
        variant="light"
        fullWidth
        onClick={localStream ? onStop : onStart}
      >
        {localStream
          ? t("multiplayer:camera.turnOff")
          : t("multiplayer:camera.turnOn")}
      </Button>
    </Card>
  );
  return (
    <Stack w={240} gap="xs">
      {myTurn ? (
        <>
          {localTile}
          {remoteTile}
        </>
      ) : (
        <>
          {remoteTile}
          {localTile}
        </>
      )}
      {error && (
        <Alert color="red" p="xs">
          {t("multiplayer:camera.error")}
        </Alert>
      )}
    </Stack>
  );
};

export default CameraPanel;
