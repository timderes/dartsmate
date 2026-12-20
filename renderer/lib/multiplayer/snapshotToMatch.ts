import createMatchPlayer from "@/lib/lobby/createMatchPlayer";
import type { Match, Player } from "@/types/match";
import type { MatchSnapshot, PublicProfile } from "./protocol";

/** A stand-in profile for a player we only know by their public data. */
export const createRemotePlayer = (shared: PublicProfile): Player =>
  createMatchPlayer({
    uuid: shared.uuid,
    username: shared.username,
    color: shared.color,
    name: { firstName: "", lastName: "" },
    bio: "",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isGuestProfile: true,
    statistics: {
      average: 0,
      playedMatches: 0,
      playedTrainings: 0,
      thrownDarts: 0,
      thrownOneHundredAndEighty: 0,
    },
  });

/**
 * Rebuilds a saveable match from what a guest received. The guest never sees names,
 * avatars or bios of others, only the public data and the full throw history.
 */
export const snapshotToMatch = (
  snapshot: MatchSnapshot,
  meta: { appVersion: string; now: number },
): Match => ({
  appVersion: meta.appVersion,
  createdAt: meta.now,
  updatedAt: meta.now,
  initialScore: snapshot.initialScore,
  matchCheckout: snapshot.matchCheckout,
  matchStatus: snapshot.matchStatus,
  legs: snapshot.legs,
  sets: snapshot.sets,
  uuid: snapshot.matchUuid,
  players: snapshot.players.map((p) => ({
    ...createRemotePlayer(p),
    scoreLeft: p.scoreLeft,
    isWinner: p.isWinner,
    legsWon: p.legsWon,
    setsWon: p.setsWon,
    rounds: p.rounds,
  })),
});
