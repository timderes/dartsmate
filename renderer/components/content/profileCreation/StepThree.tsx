import { Button, Group, Paper, Title, Text, Stack } from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import ProfileAvatar from "@/components/content/ProfileAvatar";
import { IconCamera, IconPhotoUp, IconPhotoX } from "@tabler/icons-react";
import { FileButton } from "@mantine/core";
import { useRef } from "react";
import resizeAvatarImage from "@/utils/avatars/resizeAvatarImage";
import log from "electron-log/renderer";
import type { FormRulesRecord, UseFormReturnType } from "@mantine/form";
import type { Profile } from "@/types/profile";
import { notifications } from "@mantine/notifications";

const StepThree = ({
  form,
}: {
  form: UseFormReturnType<Profile, Profile, FormRulesRecord<Profile>>;
}) => {
  const { t } = useTranslation();
  const resetRef = useRef<() => void>(null);

  const handleFileChange = (file: File | null) => {
    if (!file) return;

    resizeAvatarImage({ file })
      .then((resizedBase64) => {
        form.setFieldValue("avatarImage", resizedBase64);
      })
      .catch((error) => {
        log.error("Error resizing the file: ", error);
        notifications.show({
          color: "red",
          title: t("profile:notifications.resizeAvatarError.title"),
          message: t("profile:notifications.resizeAvatarError.text"),
        });
      })
      // Allows selecting the same file again after removing it
      .finally(() => resetRef.current?.());
  };

  return (
    <Paper p="lg" withBorder>
      <Title>{t("profile:stepsProfileCreation.avatar.title")}</Title>
      <Text c="dimmed">
        {t("profile:stepsProfileCreation.avatar.description")}
      </Text>
      <Stack align="center" gap="xs" mt="lg">
        <ProfileAvatar profile={form.values} size={120} />
        <Text size="xs" c="dimmed">
          {t("profile:avatarHint")}
        </Text>
      </Stack>
      <Group justify="center" mt="lg">
        <Button
          disabled
          leftSection={<IconCamera stroke={1.5} />}
          variant="default"
        >
          {t("profile:webcam")}
        </Button>
        <FileButton
          resetRef={resetRef}
          onChange={handleFileChange}
          accept="image/png,image/jpeg"
          aria-label={t("profile:photoUpload")}
          multiple={false}
        >
          {(props) => (
            <Button
              {...props}
              leftSection={<IconPhotoUp stroke={1.5} />}
              variant="default"
            >
              {t("profile:photoUpload")}
            </Button>
          )}
        </FileButton>
        <Button
          variant="default"
          leftSection={<IconPhotoX stroke={1.5} />}
          disabled={!form.values.avatarImage}
          onClick={() => {
            form.setFieldValue("avatarImage", undefined);
            resetRef.current?.();
          }}
        >
          {t("profile:removePhotoUpload")}
        </Button>
      </Group>
    </Paper>
  );
};

export default StepThree;
