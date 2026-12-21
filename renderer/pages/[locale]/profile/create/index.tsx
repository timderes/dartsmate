import type { NextPage } from "next";
import { makeStaticProperties } from "@/lib/getStatic";
import {
  Box,
  Button,
  Group,
  Paper,
  Progress,
  Stack,
  Stepper,
  Text,
} from "@mantine/core";
import ProfileAvatar from "@/components/content/ProfileAvatar";
import getFormattedName from "@/utils/misc/getFormattedName";
import FadeIn from "@/components/motion/FadeIn";
import {
  PROFILE_INPUT_STEPS,
  getStepFields,
  getStepProgress,
} from "@/lib/profile/profileSteps";
import { useTranslation } from "next-i18next/pages";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/router";
import { useSearchParams } from "next/navigation";
import log from "electron-log/renderer";
import addProfileToDatabase from "@/lib/db/profiles/addProfile";
import { notifications } from "@mantine/notifications";
import formatLocalizedRoute from "@/utils/navigation/formatLocalizedRoute";
import OnlyControlsLayout from "@/components/layouts/OnlyControlsLayout";
import useProfileForm from "@/hooks/useProfileForm";
import StepOne from "@/components/content/profileCreation/StepOne";
import { useProfile } from "@/contexts/ProfileContext";
import { modals } from "@mantine/modals";
import StepTwo from "@/components/content/profileCreation/StepTwo";
import StepThree from "@/components/content/profileCreation/StepThree";
import SharedConfirmModalProps from "@/utils/modals/sharedConfirmModalProps";
import { APP_SHELL } from "@/utils/constants";

/**
 * The profile creation page, which is a multi-step form that allows users to create a new profile.
 * Can be used to create a guest profile, when `isGuest` is passed as a query parameter.
 */
const CreateProfilePage: NextPage = () => {
  const params = useSearchParams();
  const {
    t,
    i18n: { language: locale },
  } = useTranslation();
  const router = useRouter();
  const isGuestProfile = params.get("isGuest") ? true : false;
  const { form } = useProfileForm(isGuestProfile);
  const { refreshProfile } = useProfile();

  const pageHeight = `calc(100vh - ${APP_SHELL.HEADER_HEIGHT}px)`;

  const [active, setActive] = useState(0);
  const isFirstPage = active === 0;
  // Hardcoded value based on the number of steps in the form. Maybe there is a better way to determine this?
  const isLastPage = active === PROFILE_INPUT_STEPS;

  const nextStep = () =>
    setActive((current) => (!isLastPage ? current + 1 : current));
  const prevStep = () =>
    setActive((current) => (!isFirstPage ? current - 1 : current));

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const { hasErrors } = form.validate();
    if (hasErrors) return;

    addProfileToDatabase(form.values)
      .then(async () => {
        log.info("Successfully added a new profile to the database.");
        if (!isGuestProfile) {
          window.ipc.setDefaultProfileUUID(form.values.uuid);
        }
        await refreshProfile();
        void router.push(formatLocalizedRoute({ locale, route: "/" }));
      })
      .catch((err) => {
        log.error("Unable to add a new profile to the database. Error: ", err);
        notifications.show({
          title: t("profile:notifications.createProfileError.title"),
          message: t("profile:notifications.createProfileError.text"),
        });
      });
  };

  const handleCancelProfileCreation = () => {
    modals.openConfirmModal({
      title: t("profile:cancelProfileCreation.title"),
      children: <Text>{t("profile:cancelProfileCreation.text")}</Text>,
      onConfirm: () =>
        void router.push(
          formatLocalizedRoute({
            locale,
            route: isGuestProfile ? "/profile/all" : "/profileSetupIntro",
          }),
        ),
      labels: {
        confirm: t("confirm"),
        cancel: t("cancel"),
      },
      ...SharedConfirmModalProps,
    });
  };

  const validateAndGoToNextPage = () => {
    // Only the fields of the current step have to be valid to continue
    const results = getStepFields(active).map((field) =>
      form.validateField(field),
    );

    if (!results.some((result) => result.hasError)) {
      nextStep();
    }
  };

  return (
    <OnlyControlsLayout>
      <Box component="form" h={pageHeight} onSubmit={(e) => handleSubmit(e)}>
        <Stack p="lg" justify="space-between" maw={1200} mx="auto" h="100%">
          <Stack gap="md">
            <Paper withBorder p="md">
              <Group justify="space-between" wrap="nowrap">
                <Group wrap="nowrap">
                  <ProfileAvatar profile={form.values} size="lg" />
                  <Stack gap={0}>
                    <Text fw={600}>
                      {getFormattedName(form.values.name) ||
                        t("profile:previewPlaceholder")}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {form.values.username
                        ? `@${form.values.username}`
                        : t("profile:previewUsernamePlaceholder")}
                    </Text>
                  </Stack>
                </Group>
                <Stack gap={4} w={180}>
                  <Text size="xs" c="dimmed" ta="right">
                    {t("profile:stepProgress", {
                      CURRENT: Math.min(active + 1, PROFILE_INPUT_STEPS),
                      TOTAL: PROFILE_INPUT_STEPS,
                    })}
                  </Text>
                  <Progress value={getStepProgress(active)} animated={false} />
                </Stack>
              </Group>
            </Paper>
            <Stepper
              active={active}
              allowNextStepsSelect={false}
              onStepClick={setActive}
            >
              <Stepper.Step
                label={t("profile:step.label.profile")}
                description=""
              >
                <FadeIn>
                  <StepOne form={form} />
                </FadeIn>
              </Stepper.Step>
              <Stepper.Step label={t("profile:step.label.misc")} description="">
                <FadeIn>
                  <StepTwo form={form} />
                </FadeIn>
              </Stepper.Step>
              <Stepper.Step
                label={t("profile:step.label.avatar")}
                description=""
              >
                <FadeIn>
                  <StepThree form={form} />
                </FadeIn>
              </Stepper.Step>
              <Stepper.Completed>
                <FadeIn>
                  <Paper withBorder p="lg" mb="md">
                    <Stack align="center" gap="xs">
                      <ProfileAvatar profile={form.values} size={96} />
                      <Text fw={600} size="lg">
                        {getFormattedName(form.values.name)}
                      </Text>
                      <Text c="dimmed">@{form.values.username}</Text>
                      <Text size="sm" ta="center">
                        {t(
                          "profile:stepsProfileCreation.completed.description",
                        )}
                      </Text>
                    </Stack>
                  </Paper>
                </FadeIn>
                <Group grow>
                  <Button type="submit">
                    {t("profile:buttons.createProfile")}
                  </Button>
                  <Button
                    onClick={() => handleCancelProfileCreation()}
                    variant="default"
                  >
                    {t("cancel")}
                  </Button>
                </Group>
              </Stepper.Completed>
            </Stepper>
          </Stack>
          <Group justify="space-between">
            <Button variant="default" disabled={isFirstPage} onClick={prevStep}>
              {t("back")}
            </Button>
            <Button
              disabled={isLastPage}
              onClick={() => validateAndGoToNextPage()}
            >
              {t("next")}
            </Button>
          </Group>
        </Stack>
      </Box>
    </OnlyControlsLayout>
  );
};

export default CreateProfilePage;

export const getStaticProps = makeStaticProperties([
  "common",
  "countries",
  "profile",
]);

export { getStaticPaths } from "@/lib/getStatic";
