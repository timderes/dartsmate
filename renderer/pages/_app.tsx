import type { AppProps } from "next/app";
import { createTheme, MantineProvider } from "@mantine/core";
import { appWithTranslation } from "next-i18next/pages";
import { Notifications } from "@mantine/notifications";
import { ModalsProvider } from "@mantine/modals";
import { useHotkeys } from "@mantine/hooks";
import sendIPC from "@/utils/ipc/send";
import { NOTIFICATION_LIMIT } from "@/utils/constants";
import { ProfileProvider } from "@/contexts/ProfileContext";
import { MultiplayerProvider } from "@/contexts/MultiplayerContext";
import LobbyProvider from "@/providers/LobbyProvider";

// All packages except `@mantine/hooks` require styles imports!
import "@mantine/core/styles.css";
import "@mantine/dropzone/styles.css";
import "@mantine/notifications/styles.css";
import "@mantine/charts/styles.css";

// Put overrides with custom stylesheets here
import "../styles/globals.css";
import "../styles/scrollbar.css";
import "../styles/animatedIcon.css";
import "../styles/motion.css";

/*
 * @see https://mantine.dev/theming/mantine-provider/#theme
 */
const appTheme = createTheme({
  primaryColor: "red",
});

const App = ({ Component, pageProps }: AppProps) => {
  /**
   * Hotkeys that can be used throughout the app.
   *
   * @see https://mantine.dev/hooks/use-hotkeys/
   */
  useHotkeys([["CTRL+F1", () => sendIPC("reload-app")]], ["INPUT", "TEXTAREA"]);

  return (
    <MantineProvider
      deduplicateInlineStyles
      defaultColorScheme="auto"
      theme={appTheme}
    >
      <Notifications position="top-right" limit={NOTIFICATION_LIMIT} />
      <ModalsProvider>
        <ProfileProvider>
          <LobbyProvider>
            <MultiplayerProvider>
              <Component {...pageProps} />
            </MultiplayerProvider>
          </LobbyProvider>
        </ProfileProvider>
      </ModalsProvider>
    </MantineProvider>
  );
};

export default appWithTranslation(App);
