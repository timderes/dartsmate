import { createContext, useContext, type ReactNode } from "react";
import { useMultiplayerSession } from "@/hooks/useMultiplayerSession";

type MultiplayerContextValue = ReturnType<typeof useMultiplayerSession>;

const MultiplayerContext = createContext<MultiplayerContextValue | undefined>(
  undefined,
);

/**
 * Keeps the multiplayer session above the pages, so navigating to another menu item
 * does not end a running match. Only leaving on purpose (or closing the app) does.
 */
export const MultiplayerProvider = ({ children }: { children: ReactNode }) => {
  const session = useMultiplayerSession();
  return (
    <MultiplayerContext.Provider value={session}>
      {children}
    </MultiplayerContext.Provider>
  );
};

export const useMultiplayer = (): MultiplayerContextValue => {
  const context = useContext(MultiplayerContext);
  if (!context) {
    throw new Error("useMultiplayer must be used within a MultiplayerProvider");
  }
  return context;
};
