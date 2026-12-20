import type { NextPage } from "next";
import { makeStaticProperties } from "@/lib/getStatic";
import { Box, Button, Group, Stack, Stepper, Text } from "@mantine/core";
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
  const isLastPage = active === 3;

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
    const { hasErrors } = form.validate();

    if (!hasErrors) {
      nextStep();
    }
  };

  return (
    <OnlyControlsLayout>
      <Box component="form" h={pageHeight} onSubmit={(e) => handleSubmit(e)}>
        <Stack p="lg" justify="space-between" maw={1200} mx="auto" h="100%">
          <Stepper
            active={active}
            allowNextStepsSelect={false}
            onStepClick={setActive}
          >
            <Stepper.Step
              label={t("profile:step.label.profile")}
              description=""
            >
              <StepOne form={form} />
            </Stepper.Step>
            <Stepper.Step label={t("profile:step.label.misc")} description="">
              <StepTwo form={form} />
            </Stepper.Step>
            <Stepper.Step label={t("profile:step.label.avatar")} description="">
              <StepThree form={form} />
            </Stepper.Step>
            <Stepper.Completed>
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
