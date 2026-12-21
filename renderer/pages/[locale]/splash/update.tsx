import { useMantineTheme } from "@mantine/core";
import FadeIn from "@/components/motion/FadeIn";
import { makeStaticProperties } from "@/lib/getStatic";
import AnimatedLoaderIcon from "@/components/content/AnimatedLoaderIcon";
import { UpdaterProvider } from "@/contexts/UpdaterContext";
import useUpdater from "@/hooks/useUpdater";
import UpdaterActionButtons from "@/components/updater/UpdaterActionButtons";
import UpdaterProgressBar from "@/components/updater/UpdaterProgressBar";
import UpdaterStatusText from "@/components/updater/UpdaterStatusText";
import UpdaterLayout from "@/components/layouts/UpdaterLayout";

/*
 * Size of the animated loader icon
 */
const iconSize = 92; // px

/**
 * Splash page displayed during the update process.
 */
const SplashUpdatePage = () => {
  const theme = useMantineTheme();
  const { status, updateInfo, error, progress, progressInfo, downloaded } =
    useUpdater();

  return (
    <UpdaterProvider
      downloaded={downloaded}
      error={error}
      progress={progress}
      progressInfo={progressInfo}
      status={status}
      updateInfo={updateInfo}
    >
      <UpdaterLayout>
        <FadeIn>
          <AnimatedLoaderIcon
            color={theme.colors.red[7]}
            style={{ margin: "auto" }}
            width={iconSize}
            height={iconSize}
          />
          <UpdaterStatusText />
          <UpdaterProgressBar />
          <UpdaterActionButtons />
        </FadeIn>
      </UpdaterLayout>
    </UpdaterProvider>
  );
};

export default SplashUpdatePage;

export const getStaticProps = makeStaticProperties(["common", "updater"]);
export { getStaticPaths } from "@/lib/getStatic";
