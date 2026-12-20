import { useEffect, useState } from "react";
import type { ProgressInfo, UpdateInfo } from "electron-updater";
import type { UpdateStatus } from "@/contexts/UpdaterContext";
import log from "electron-log/renderer";
import { useMounted } from "@mantine/hooks";

/**
 * Reduces an unknown error payload to a short, readable message.
 */
const getErrorMessage = (data: unknown): string => {
  if (typeof data === "string" && data.trim()) return data.trim();
  if (data instanceof Error && data.message) return data.message;
  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string" &&
    data.message.trim()
  ) {
    return data.message.trim();
  }
  return "Unknown error";
};

/**
 * Hook to manage the application update process.
 */
const useUpdater = () => {
  const [status, setStatus] = useState<UpdateStatus>("idle");
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressInfo, setProgressInfo] = useState<ProgressInfo | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const isMounted = useMounted();

  useEffect(() => {
    if (!isMounted) return;

    const unsubscribe = window.ipc.onUpdateMessage((event, data) => {
      log.info("Update event:", event, data);

      switch (event) {
        case "checking":
          setStatus("checking");
          break;

        case "available":
          setStatus("available");
          if (data) {
            const info = data as UpdateInfo;
            setUpdateInfo(info);
          }
          break;

        case "not-available":
          setStatus("appIsUpToDate");
          break;

        case "progress":
          setStatus("downloading");
          if (data) {
            const info = data as ProgressInfo;
            setProgress(info.percent ?? 0);
            setProgressInfo(info);
          }
          break;

        case "downloaded":
          setStatus("downloadComplete");
          setDownloaded(true);
          break;

        case "error":
          // The raw message can contain a whole HTTP response, so it is only logged.
          log.error("Updater error:", getErrorMessage(data));
          setStatus("error");
          setError(getErrorMessage(data));
          break;

        default:
          log.warn(`Unhandled update event: ${event}`, data);
      }
    });

    // Trigger an initial update check after subscribing so status won't stay idle
    window.ipc.checkForAppUpdate().catch((err) => {
      log.error("Failed to check for app update:", err);
      setStatus("error");
      setError(getErrorMessage(err));
    });

    return () => {
      unsubscribe?.();
    };
  }, [isMounted]);

  return {
    status,
    updateInfo,
    error,
    progress,
    progressInfo,
    downloaded,
  };
};

export default useUpdater;
