import type { IpcRendererEvent } from "electron";
import { contextBridge, ipcRenderer } from "electron";
import type {
  ProgressInfo,
  UpdateCheckResult,
  UpdateInfo,
} from "electron-updater";

/**
 * The only channels the renderer may send fire-and-forget messages on.
 */
const ALLOWED_SEND_CHANNELS = [
  "close-app",
  "minimize-app-window",
  "reload-app",
] as const;

const handler = {
  send(channel: string, value: unknown) {
    if (!(ALLOWED_SEND_CHANNELS as readonly string[]).includes(channel)) {
      throw new Error(`IPC channel "${channel}" is not allowed.`);
    }
    ipcRenderer.send(channel, value);
  },
  setLocale(locale: string) {
    void ipcRenderer.invoke("setLocale", locale);
  },
  getLatestSeenChangelogVersion() {
    return ipcRenderer.invoke("getLatestSeenChangelogVersion");
  },
  setLatestSeenChangelogVersion(version: string) {
    void ipcRenderer.invoke("setLatestSeenChangelogVersion", version);
  },
  setDefaultProfileUUID(uuid: string) {
    void ipcRenderer.invoke("setDefaultProfileUUID", uuid);
  },
  getDefaultProfileUUID() {
    return ipcRenderer.invoke("getDefaultProfileUUID");
  },
  removeDefaultProfileUUID() {
    void ipcRenderer.invoke("removeDefaultProfileUUID");
  },
  removeAppSettings() {
    void ipcRenderer.invoke("removeAppSettings");
  },
  checkForAppUpdate(): Promise<UpdateCheckResult | null> {
    return ipcRenderer.invoke("check-for-app-update");
  },
  destroyUpdaterWindow(): void {
    ipcRenderer.send("destroy-updater-window");
  },
  quitAndInstall(): void {
    ipcRenderer.send("quit-and-install");
  },
  startDownload() {
    return ipcRenderer.invoke("start-download");
  },
  onUpdateMessage(
    callback: (event: string, data?: UpdateInfo | ProgressInfo | Error) => void,
  ) {
    const sub = (
      _: IpcRendererEvent,
      {
        event,
        data,
      }: { event: string; data?: UpdateInfo | ProgressInfo | Error },
    ) => callback(event, data);
    ipcRenderer.on("update-message", sub);
    return () => ipcRenderer.removeListener("update-message", sub);
  },
};

contextBridge.exposeInMainWorld("ipc", handler);
export type IpcHandler = typeof handler;
