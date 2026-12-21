import { useEffect, useState } from "react";
import type { Match } from "@/types/match";
import getAllMatchesFromDatabase from "@/lib/db/matches/getAllMatches";
import log from "electron-log/renderer";

/** Loads all matches once. `undefined` while loading. */
const useAllMatches = (): [
  Match[] | undefined,
  React.Dispatch<React.SetStateAction<Match[] | undefined>>,
] => {
  const [matches, setMatches] = useState<Match[] | undefined>(undefined);

  useEffect(() => {
    let active = true;
    getAllMatchesFromDatabase()
      .then((all) => {
        if (active) setMatches(all);
      })
      .catch((error) => {
        log.error("Unable to load matches. Error:", error);
        if (active) setMatches([]);
      });
    return () => {
      active = false;
    };
  }, []);

  return [matches, setMatches];
};

export default useAllMatches;
