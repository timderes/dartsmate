import { Group, Paper, Stack, Text, UnstyledButton } from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import type { Match } from "@/types/match";
import { getMatchOutcome, getOpponents } from "@/lib/history/matchHistory";
import ProfileAvatar from "@/components/content/ProfileAvatar";
import MatchOutcomeBadge from "@/components/content/history/MatchOutcomeBadge";
import { getLocaleDate } from "@/utils/misc/getLocalDate";
import getFormattedName from "@/utils/misc/getFormattedName";

type RecentMatchesProps = {
  matches: Match[];
  profileUuid: string;
  onOpen: (match: Match) => void;
};

/** Compact list of matches; callers pass them already sorted and limited. */
const RecentMatches = ({
  matches,
  profileUuid,
  onOpen,
}: RecentMatchesProps) => {
  const { t } = useTranslation();

  if (matches.length === 0) {
    return (
      <Text c="dimmed" fs="italic">
        {t("profile:noRecentMatches")}
      </Text>
    );
  }

  return (
    <Stack gap="xs">
      {matches.map((match) => {
        const opponents = getOpponents(match, profileUuid);
        return (
          <UnstyledButton key={match.uuid} onClick={() => onOpen(match)}>
            <Paper withBorder p="sm" className="dm-lift">
              <Group justify="space-between" wrap="nowrap">
                <Group wrap="nowrap" gap="sm">
                  {opponents[0] ? (
                    <ProfileAvatar profile={opponents[0]} size="md" />
                  ) : null}
                  <Stack gap={0}>
                    <Text fw={500} size="sm">
                      {t("profile:vs")}{" "}
                      {opponents.length > 0
                        ? opponents
                            .map((o) => getFormattedName(o.name) || o.username)
                            .join(", ")
                        : "-"}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {getLocaleDate(match.createdAt)} ·{" "}
                      {t("match:displayName", {
                        score: match.initialScore,
                        checkout: match.matchCheckout,
                      })}
                    </Text>
                  </Stack>
                </Group>
                <MatchOutcomeBadge
                  outcome={getMatchOutcome(match, profileUuid)}
                />
              </Group>
            </Paper>
          </UnstyledButton>
        );
      })}
    </Stack>
  );
};

export default RecentMatches;
