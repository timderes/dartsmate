import updatePlayerStatistics from "@/lib/playing/player/updatePlayerStatistics";
import type { Match } from "@/types/match";

import database from "../database";

/**
 * Saves a finished or aborted match and updates the statistics of its players
 * in a single transaction, so either everything or nothing is written.
 *
 * The statistics are calculated from the profile as it is stored right now, not
 * from the copy inside the match, which dates back to the time the player joined
 * the lobby.
 *
 * Saving the same match twice has no effect.
 */
const saveMatchResult = async (match: Match): Promise<void> => {
  await database.transaction(
    "rw",
    database.matches,
    database.profiles,
    async () => {
      if (await database.matches.get(match.uuid)) return;

      await database.matches.add(match);

      for (const player of match.players) {
        const profile = await database.profiles.get(player.uuid);

        // Players without a stored profile have no statistics to update
        if (!profile) continue;

        await database.profiles.update(player.uuid, {
          statistics: updatePlayerStatistics({
            ...player,
            statistics: profile.statistics,
          }),
        });
      }
    },
  );
};

export default saveMatchResult;
