import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Group,
  PasswordInput,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { IconDoorEnter, IconLock, IconPlus } from "@tabler/icons-react";
import { useTranslation } from "next-i18next/pages";
import DefaultLayout from "@/components/layouts/Default";
import PageHeader from "@/components/content/PageHeader";
import MultiplayerMatchView from "@/components/multiplayer/MultiplayerMatchView";
import { useProfile } from "@/contexts/ProfileContext";
import { modals } from "@mantine/modals";
import { useMultiplayer } from "@/contexts/MultiplayerContext";
import { makeStaticProperties } from "@/lib/getStatic";

const MultiplayerPage = () => {
  const { t } = useTranslation();
  const { profile } = useProfile();
  const session = useMultiplayer();
  const camera = {
    localStream: session.localStream,
    remoteStream: session.remoteStream,
    error: session.cameraError,
    onStart: () => void session.startCamera(),
    onStop: session.stopCamera,
  };
  const [view, setView] = useState<"menu" | "join">("menu");
  const [codeInput, setCodeInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [invalid, setInvalid] = useState(false);

  const rejectionText = session.rejection
    ? t(`multiplayer:rejected.${session.rejection}`)
    : undefined;

  const noticeText = session.notice
    ? t(`multiplayer:notice.${session.notice.kind}`, {
        NAME: "name" in session.notice ? session.notice.name : "",
      })
    : undefined;

  const confirmLeave = () =>
    modals.openConfirmModal({
      title: t("multiplayer:leaveConfirm.title"),
      children: <Text size="sm">{t("multiplayer:leaveConfirm.text")}</Text>,
      labels: {
        confirm: t("multiplayer:leaveConfirm.confirm"),
        cancel: t("multiplayer:leaveConfirm.cancel"),
      },
      confirmProps: { color: "red" },
      onConfirm: session.leave,
    });

  const renderBody = () => {
    if (!profile) {
      return <Alert>{t("multiplayer:joining.noProfile")}</Alert>;
    }

    if (session.snapshot && session.phase === "playing") {
      return (
        <MultiplayerMatchView
          snapshot={session.snapshot}
          myUuid={session.myUuid}
          onIntent={session.sendIntent}
          locked={session.notice !== undefined}
          onLeave={confirmLeave}
          camera={camera}
        />
      );
    }

    if (session.phase === "ended" && session.snapshot) {
      return (
        <MultiplayerMatchView
          snapshot={session.snapshot}
          myUuid={session.myUuid}
          onIntent={session.sendIntent}
          locked={session.notice !== undefined}
          camera={camera}
          onLeave={() => {
            session.leave();
            setView("menu");
          }}
        />
      );
    }

    if (session.phase === "hosting") {
      const players = session.snapshot?.players ?? [];
      return (
        <Card withBorder maw={480}>
          <Stack>
            <div>
              <Text c="dimmed" fz="sm">
                {t("multiplayer:hosting.code")}
              </Text>
              <Title order={1} style={{ letterSpacing: 6 }}>
                {session.code}
              </Title>
            </div>
            <div>
              <Text c="dimmed" fz="sm">
                {t("multiplayer:hosting.password")}
              </Text>
              <Text fw="bold" fz="xl" ff="monospace">
                {session.password}
              </Text>
            </div>
            <Text fz="sm">{t("multiplayer:hosting.share")}</Text>
            {session.pendingJoin && (
              <Alert
                title={t("multiplayer:hosting.wantsToJoin", {
                  NAME: session.pendingJoin.profile.username,
                })}
              >
                <Group mt="sm">
                  <Button
                    variant="default"
                    onClick={() => session.pendingJoin?.decide(false)}
                  >
                    {t("multiplayer:hosting.deny")}
                  </Button>
                  <Button onClick={() => session.pendingJoin?.decide(true)}>
                    {t("multiplayer:hosting.allow")}
                  </Button>
                </Group>
              </Alert>
            )}
            <Text fz="sm" c="dimmed">
              {t("multiplayer:hosting.players")}:{" "}
              {players.map((p) => p.username).join(", ")}
            </Text>
            {players.length < 2 && (
              <Text fz="sm">{t("multiplayer:hosting.waiting")}</Text>
            )}
            <Group>
              <Button variant="default" onClick={session.leave}>
                {t("multiplayer:match.leave")}
              </Button>
              <Button
                disabled={players.length < 2}
                onClick={session.startMatch}
              >
                {t("multiplayer:hosting.start")}
              </Button>
            </Group>
          </Stack>
        </Card>
      );
    }

    if (session.phase === "joining") {
      const seated = session.snapshot !== undefined;
      return (
        <Card withBorder maw={480}>
          <Stack>
            <Text>
              {rejectionText ??
                (seated
                  ? t("multiplayer:joining.waitingForStart")
                  : t("multiplayer:joining.waitingForHost"))}
            </Text>
            <Button variant="default" onClick={session.leave}>
              {t("multiplayer:match.leave")}
            </Button>
          </Stack>
        </Card>
      );
    }

    if (view === "join") {
      return (
        <Card withBorder maw={480}>
          <Stack>
            <TextInput
              label={t("multiplayer:joining.code")}
              placeholder="482913"
              inputMode="numeric"
              maxLength={6}
              value={codeInput}
              onChange={(e) => setCodeInput(e.currentTarget.value)}
            />
            <PasswordInput
              label={t("multiplayer:joining.password")}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.currentTarget.value)}
            />
            <TextInput
              label={t("multiplayer:joining.profile")}
              value={profile.username}
              readOnly
            />
            {invalid && (
              <Text c="red" fz="sm">
                {t("multiplayer:joining.invalid")}
              </Text>
            )}
            <Group>
              <Button variant="default" onClick={() => setView("menu")}>
                {t("multiplayer:match.leave")}
              </Button>
              <Button
                onClick={() =>
                  setInvalid(
                    !session.joinRoom(codeInput, passwordInput, profile),
                  )
                }
              >
                {t("multiplayer:joining.button")}
              </Button>
            </Group>
          </Stack>
        </Card>
      );
    }

    return (
      <Stack maw={480}>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <UnstyledButton onClick={() => session.startHosting(profile)}>
            <Card withBorder h="100%">
              <IconPlus />
              <Text fw="bold">{t("multiplayer:host.title")}</Text>
              <Text fz="sm" c="dimmed">
                {t("multiplayer:host.text")}
              </Text>
            </Card>
          </UnstyledButton>
          <UnstyledButton onClick={() => setView("join")}>
            <Card withBorder h="100%">
              <IconDoorEnter />
              <Text fw="bold">{t("multiplayer:join.title")}</Text>
              <Text fz="sm" c="dimmed">
                {t("multiplayer:join.text")}
              </Text>
            </Card>
          </UnstyledButton>
        </SimpleGrid>
        <Group gap="xs" c="dimmed">
          <IconLock size={16} />
          <Text fz="xs">{t("multiplayer:privacy")}</Text>
        </Group>
      </Stack>
    );
  };

  return (
    <DefaultLayout withNavbarOpen>
      <PageHeader title={t("multiplayer:title")}>
        {t("multiplayer:subtitle")}
      </PageHeader>
      {(noticeText ??
        (session.phase === "playing" ? rejectionText : undefined)) && (
        <Alert color="orange" mb="md">
          {noticeText ?? rejectionText}
        </Alert>
      )}
      {renderBody()}
    </DefaultLayout>
  );
};

export default MultiplayerPage;

export const getStaticProps = makeStaticProperties([
  "common",
  "match",
  "multiplayer",
]);

export { getStaticPaths } from "@/lib/getStatic";
