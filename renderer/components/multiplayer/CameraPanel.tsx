import { useEffect, useRef } from "react";
import { Alert, Badge, Button, Card, Group, Stack, Text } from "@mantine/core";
import { IconVideoOff } from "@tabler/icons-react";
import { useTranslation } from "next-i18next/pages";

export type CameraControls = {
  localStream?: MediaStream;
  remoteStream?: MediaStream;
  error: boolean;
  onStart: () => void;
  onStop: () => void;
};

const Video = ({
  stream,
  muted,
}: {
  stream?: MediaStream;
  muted?: boolean;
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
      style={{ width: "100%", borderRadius: 8, display: "block" }}
    />
  ) : (
    <Group
      justify="center"
      align="center"
      style={{
        height: 90,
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
  onStart,
  onStop,
}: CameraControls) => {
  const { t } = useTranslation();
  return (
    <Stack w={200} gap="xs">
      <Card withBorder p="xs">
        <Video stream={remoteStream} />
        <Text fz="xs" c="dimmed" mt={4}>
          {remoteStream
            ? t("multiplayer:camera.live")
            : t("multiplayer:camera.opponentOff")}
        </Text>
      </Card>
      <Card withBorder p="xs">
        <Video stream={localStream} muted />
        <Group justify="space-between" mt={4}>
          <Text fz="xs">{t("multiplayer:camera.you")}</Text>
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
      {error && (
        <Alert color="red" p="xs">
          {t("multiplayer:camera.error")}
        </Alert>
      )}
    </Stack>
  );
};

export default CameraPanel;
