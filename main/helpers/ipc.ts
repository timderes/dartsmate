import { BrowserWindow, app, ipcMain } from "electron";
import { appSettingsStore } from "./stores";
import log from "electron-log";

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0 && value.length < 200;

ipcMain.handle("setLocale", (_, locale: unknown) => {
  if (!isNonEmptyString(locale)) return;
  appSettingsStore.set("locale", locale);
});

ipcMain.handle("removeAppSettings", () => {
  appSettingsStore.clear();
});

ipcMain.handle("setDefaultProfileUUID", (_, uuid: unknown) => {
  if (!isNonEmptyString(uuid)) return;
  appSettingsStore.set("defaultProfileUUID", uuid);
});

ipcMain.handle("getDefaultProfileUUID", (): string | undefined => {
  const uuid = appSettingsStore.get("defaultProfileUUID");

  return uuid;
});

ipcMain.handle("removeDefaultProfileUUID", () => {
  appSettingsStore.delete("defaultProfileUUID");
});

ipcMain.handle("getLatestSeenChangelogVersion", (): string | undefined => {
  const version = appSettingsStore.get("latestSeenChangelogVersion");
  return version;
});

ipcMain.handle("setLatestSeenChangelogVersion", (_, version: unknown) => {
  if (!isNonEmptyString(version)) return;
  appSettingsStore.set("latestSeenChangelogVersion", version);
  log.info(`Set latest seen changelog version to ${version}`);
});

ipcMain.on("minimize-app-window", () => {
  const focusedWindow = BrowserWindow.getFocusedWindow();

  if (focusedWindow) {
    focusedWindow.minimize();
  } else {
    log.error("Attempted to minimize app window, but no focused window found.");
  }
});

ipcMain.on("close-app", () => {
  app.quit();
});

ipcMain.on("reload-app", () => {
  //! Note that this method does not quit the app when executed, you have to call
  //! `app.quit` or `app.exit` after calling app.relaunch to make the app restart.
  app.relaunch();
  app.quit();
});
