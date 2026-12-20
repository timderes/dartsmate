import { v4 as getUUID } from "uuid";
import type { Match } from "@/types/match";

/**
 * Turns the current lobby state into a new match.
 *
 * The lobby lives as long as the app is running, so every match started from it
 * needs its own identifier and timestamps. Otherwise the second match could not
 * be saved to the database.
 */
const createMatchFromLobby = (lobbyState: Match): Match => {
  const now = Date.now();

  return {
    ...lobbyState,
    uuid: getUUID(),
    createdAt: now,
    updatedAt: now,
  };
};

export default createMatchFromLobby;
