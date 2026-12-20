import type { NextPage } from "next";
import { makeStaticProperties } from "@/lib/getStatic";
import {
  BackgroundImage,
  Button,
  Center,
  Grid,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Title,
  useMantineColorScheme,
  useMantineTheme,
  type MantineColorScheme,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useTranslation } from "next-i18next/pages";
import { useRouter } from "next/router";
import { useState, type FormEvent } from "react";
import { v4 as getUUID } from "uuid";
import log from "electron-log/renderer";
import OnlyControlsLayout from "@/components/layouts/OnlyControlsLayout";
import { useProfile } from "@/contexts/ProfileContext";
import addProfileToDatabase from "@/lib/db/profiles/addProfile";
import formatLocalizedRoute from "@/utils/navigation/formatLocalizedRoute";
import { APP_NAME, APP_SHELL, APP_VERSION } from "@/utils/constants";
import i18next from "../../../../next-i18next.config";

/**
 * Renders the `ProfileSetupIntroPage`, displayed when no default profile exists.
 * The whole onboarding happens on this single screen: the user picks a name,
 * a language and a color scheme and starts right away.
 */
const ProfileSetupIntroPage: NextPage = () => {
  const {
    t,
    i18n: { language: locale },
  } = useTranslation();

  const router = useRouter();
  const theme = useMantineTheme();
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const { refreshProfile } = useProfile();
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const pageHeight = `calc(100vh - ${APP_SHELL.HEADER_HEIGHT}px)`;

  const languages = i18next.i18n.locales.map((value: string) => ({
    label: t(`settings:languages.${value}`),
    value,
  }));

  const handleChangeLanguage = (newLanguage: string) => {
    window.ipc.setLocale(newLanguage);
    void router.push(router.pathname.replace("[locale]", newLanguage));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = username.trim();
    if (!trimmedName) {
      setError(t("appIntro:nameRequired"));
      return;
    }

    setIsSaving(true);
    const now = Date.now();
    const uuid = getUUID();

    addProfileToDatabase({
      bio: "",
      color: theme.primaryColor,
      createdAt: now,
      isGuestProfile: false,
      name: { firstName: trimmedName, lastName: "" },
      statistics: {
        average: 0,
        playedMatches: 0,
        playedTrainings: 0,
        thrownDarts: 0,
        thrownOneHundredAndEighty: 0,
      },
      updatedAt: now,
      username: trimmedName,
      uuid,
    })
      .then(async () => {
        // The default profile is only set after the profile was stored
        window.ipc.setDefaultProfileUUID(uuid);
        // New users don't need to see what changed in older versions
        window.ipc.setLatestSeenChangelogVersion(APP_VERSION);
        await refreshProfile();
        void router.push(formatLocalizedRoute({ locale, route: "/" }));
      })
      .catch((err) => {
        log.error("Unable to add the onboarding profile. Error: ", err);
        setIsSaving(false);
        notifications.show({
          title: t("profile:notifications.createProfileError.title"),
          message: t("profile:notifications.createProfileError.text"),
        });
      });
  };

  const renderRightColumn = () => {
    return (
      <Center h={pageHeight} p="xl">
        <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 400 }}>
          <Stack gap="lg">
            <Stack gap="xs">
              <Title fw="bold">
                {t("appIntro:welcomeTitle", { APP_NAME })}
              </Title>
              <Text c="dimmed">{t("appIntro:welcomeText")}</Text>
            </Stack>
            <TextInput
              data-autofocus
              label={t("appIntro:nameLabel")}
              description={t("appIntro:nameDescription")}
              placeholder={t("appIntro:namePlaceholder")}
              value={username}
              error={error}
              maxLength={30}
              onChange={(e) => {
                setUsername(e.currentTarget.value);
                setError(null);
              }}
            />
            <Stack gap={4}>
              <Text size="sm" fw={500}>
                {t("appIntro:languageLabel")}
              </Text>
              <SegmentedControl
                fullWidth
                value={locale}
                data={languages}
                onChange={handleChangeLanguage}
              />
            </Stack>
            <Stack gap={4}>
              <Text size="sm" fw={500}>
                {t("appIntro:designLabel")}
              </Text>
              <SegmentedControl
                fullWidth
                value={colorScheme}
                data={[
                  { label: t("appIntro:design.auto"), value: "auto" },
                  { label: t("appIntro:design.light"), value: "light" },
                  { label: t("appIntro:design.dark"), value: "dark" },
                ]}
                onChange={(value) =>
                  setColorScheme(value as MantineColorScheme)
                }
              />
            </Stack>
            <Button type="submit" loading={isSaving}>
              {t("appIntro:startIntro")}
            </Button>
          </Stack>
        </form>
      </Center>
    );
  };

  return (
    <OnlyControlsLayout>
      <Grid gap={0}>
        <Grid.Col
          span={{
            xs: 6,
            xl: 7,
          }}
        >
          <BackgroundImage src="/images/dartboard.jpg" h="100%" />
        </Grid.Col>
        <Grid.Col span="auto">{renderRightColumn()}</Grid.Col>
      </Grid>
    </OnlyControlsLayout>
  );
};

export default ProfileSetupIntroPage;

export const getStaticProps = makeStaticProperties([
  "common",
  "appIntro",
  "profile",
  "settings",
]);

export { getStaticPaths } from "@/lib/getStatic";
