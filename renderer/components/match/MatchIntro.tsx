import { useCallback, useEffect, useState } from "react";
import { Text } from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import ProfileAvatar from "@/components/content/ProfileAvatar";
import { getBot } from "@/lib/bots/bots";
import getAllMatchesFromDatabase from "@/lib/db/matches/getAllMatches";
import { computeDuelStats, type DuelStats } from "@/lib/playing/headToHead";
import getFormattedName from "@/utils/misc/getFormattedName";
import type { Player } from "@/types/match";
import classes from "./MatchIntro.module.css";

type Row = { label: string; a: number | undefined; b: number | undefined };

const overallAverage = (p: Player): number | undefined => {
  const bot = getBot(p.uuid);
  return bot ? bot.rating : p.statistics.average;
};

const show = (n: number | undefined): string =>
  n === undefined ? "–" : String(Math.round(n * 10) / 10);

const MatchIntro = ({
  players,
  onDone,
}: {
  players: Player[];
  onDone: () => void;
}): React.JSX.Element | null => {
  const { t } = useTranslation(["match"]);
  const [leaving, setLeaving] = useState(false);
  const [filled, setFilled] = useState(false);
  const [duel, setDuel] = useState<DuelStats | null>(null);

  useEffect(() => {
    if (players.length !== 2) return;
    getAllMatchesFromDatabase()
      .then((ms) =>
        setDuel(computeDuelStats(ms, players[0].uuid, players[1].uuid)),
      )
      .catch(() =>
        setDuel(computeDuelStats([], players[0].uuid, players[1].uuid)),
      );
  }, []);

  const close = useCallback(() => {
    setLeaving(true);
    setTimeout(onDone, 350);
  }, [onDone]);

  useEffect(() => {
    const fill = setTimeout(() => setFilled(true), 900);
    const auto = setTimeout(close, 5200);
    return () => {
      clearTimeout(fill);
      clearTimeout(auto);
    };
  }, [close]);

  if (players.length !== 2) return null;
  const [pa, pb] = players;
  const first = duel !== null && duel.played === 0;
  const rows: Row[] = [];
  if (duel && duel.played > 0) {
    rows.push(
      { label: t("match:intro.wins"), a: duel.winsA, b: duel.winsB },
      {
        label: t("match:intro.duelAverage"),
        a: duel.averageA,
        b: duel.averageB,
      },
    );
  } else {
    rows.push({
      label: t("match:intro.average"),
      a: overallAverage(pa),
      b: overallAverage(pb),
    });
  }

  return (
    <div
      className={`${classes.overlay} ${leaving ? classes.leaving : ""}`}
      onClick={close}
      role="presentation"
    >
      <div className={classes.stage}>
        <div className={classes.heads}>
          {[pa, pb]
            .map((p, i) => (
              <div
                key={p.uuid}
                className={`${classes.side} ${i === 0 ? classes.left : classes.right}`}
              >
                <ProfileAvatar profile={p} size={110} />
                <Text fw={600} size="xl">
                  {getFormattedName(p.name)}
                </Text>
                {getBot(p.uuid) ? (
                  <Text size="xs" c="dimmed">
                    {t("match:intro.bot")}
                  </Text>
                ) : null}
              </div>
            ))
            .reduce<React.ReactNode[]>((acc, el, i) => {
              if (i === 1)
                acc.push(
                  <div key="vs" className={classes.vs}>
                    VS
                  </div>,
                );
              acc.push(el);
              return acc;
            }, [])}
        </div>
        {rows.map((row, i) => {
          const a = row.a ?? 0;
          const b = row.b ?? 0;
          const total = a + b || 1;
          return (
            <div
              key={row.label}
              className={classes.row}
              style={{ animationDelay: `${0.9 + i * 0.15}s` }}
            >
              <Text ta="right" fw={500}>
                {show(row.a)}
              </Text>
              <div className={`${classes.bar} ${classes.barLeft}`}>
                <div
                  className={classes.fill}
                  style={{
                    width: filled ? `${(a / total) * 100}%` : 0,
                    background: "var(--mantine-color-red-6)",
                  }}
                />
              </div>
              <Text className={classes.label} ta="center">
                {row.label}
              </Text>
              <div className={classes.bar}>
                <div
                  className={classes.fill}
                  style={{
                    width: filled ? `${(b / total) * 100}%` : 0,
                    background: "var(--mantine-color-blue-5)",
                  }}
                />
              </div>
              <Text fw={500}>{show(row.b)}</Text>
            </div>
          );
        })}
        {duel ? (
          <div className={classes.form}>
            {first ? (
              <Text size="sm" c="dimmed">
                {t("match:intro.firstDuel")}
              </Text>
            ) : (
              <>
                <Text size="sm" c="dimmed">
                  {t("match:intro.played", { COUNT: duel.played })}
                </Text>
                <div className={classes.dots}>
                  {duel.recent.map((r, i) => (
                    <span
                      key={i}
                      className={classes.dot}
                      style={{
                        background:
                          r === "a"
                            ? "var(--mantine-color-red-6)"
                            : r === "b"
                              ? "var(--mantine-color-blue-5)"
                              : "var(--mantine-color-dark-3)",
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : null}
        <div className={classes.hint}>{t("match:intro.skip")}</div>
      </div>
    </div>
  );
};

export default MatchIntro;
