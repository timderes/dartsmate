import type { Profile } from "@/types/profile";
import type { BotProfile } from "./types";
import { getBot } from "./bots";

/** A bot is a guest profile whose uuid is the bot id; no extra player type needed. */
export const botToProfile = (bot: BotProfile): Profile => ({
  uuid: bot.id,
  username: bot.name,
  name: { firstName: bot.name, lastName: "" },
  bio: bot.tagline,
  color: bot.color,
  country: bot.country as Profile["country"],
  avatarImage: bot.portrait,
  createdAt: 0,
  updatedAt: 0,
  isGuestProfile: true,
  statistics: {
    average: 0,
    playedMatches: 0,
    playedTrainings: 0,
    thrownDarts: 0,
    thrownOneHundredAndEighty: 0,
  },
});

export const botForPlayer = (uuid: string): BotProfile | undefined =>
  getBot(uuid);
