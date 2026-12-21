import { useTranslation } from "next-i18next/pages";
import type { NextPage } from "next";
import { makeStaticProperties } from "@/lib/getStatic";
import DefaultLayout from "@/components/layouts/Default";
import {
  ActionIcon,
  Button,
  Divider,
  EmptyState,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import { IconEdit, IconUserPlus } from "@tabler/icons-react";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useSessionStorage } from "@mantine/hooks";
import Stat from "@/components/content/Stat";
import getFormattedName from "@/utils/misc/getFormattedName";
import ProfileAvatar from "@/components/content/ProfileAvatar";
import RecentMatches from "@/components/content/history/RecentMatches";
import FadeIn from "@/components/motion/FadeIn";
import Stagger from "@/components/motion/Stagger";
import useDefaultProfile from "@/hooks/getDefaultProfile";
import useAllMatches from "@/hooks/useAllMatches";
import { useProfile } from "@/contexts/ProfileContext";
import {
  isParticipant,
  sortNewestFirst,
  summarizeMatches,
} from "@/lib/history/matchHistory";
import type { Match } from "@/types/match";

const RECENT_MATCH_COUNT = 5;

const ProfileIndexPage: NextPage = () => {
  const {
    t,
    i18n: { language: locale },
  } = useTranslation();
  const router = useRouter();

  const defaultProfile = useDefaultProfile();
  const { isLoading } = useProfile();
  const [matches] = useAllMatches();
  const [, setMatchStorage] = useSessionStorage<Match | undefined>({
    key: "currentMatch",
    defaultValue: undefined,
  });

  const ownMatches = useMemo(
    () =>
      sortNewestFirst(
        (matches ?? []).filter((m) => isParticipant(m, defaultProfile?.uuid)),
      ),
    [matches, defaultProfile?.uuid],
  );
  const summary = useMemo(
    () => summarizeMatches(ownMatches, defaultProfile?.uuid),
    [ownMatches, defaultProfile?.uuid],
  );

  if (!defaultProfile) {
    return (
      <DefaultLayout withNavbarOpen>
        {isLoading ? (
          <Stack p="xl">
            <Group>
              <Skeleton height={80} circle />
              <Stack gap="xs">
                <Skeleton height={28} width={220} />
                <Skeleton height={16} width={120} />
              </Stack>
            </Group>
            <Skeleton height={80} />
            <Skeleton height={160} />
          </Stack>
        ) : (
          <FadeIn>
            <EmptyState
              title={t("profile:noProfile")}
              description={t("profile:noProfileText")}
              icon={<IconUserPlus size={64} style={{ opacity: 0.6 }} />}
            >
              <Button
                onClick={() => void router.push(`/${locale}/profile/create`)}
              >
                {t("profile:createProfile")}
              </Button>
            </EmptyState>
          </FadeIn>
        )}
      </DefaultLayout>
    );
  }

  const stats = defaultProfile.statistics;

  return (
    <DefaultLayout withNavbarOpen>
      <Paper component="header" radius={0} p="xl" m={0}>
        <Stack gap="lg">
          <Group align="start">
            <ProfileAvatar
              color={defaultProfile.color}
              profile={defaultProfile}
              size="xl"
              variant="filled"
            />
            <Stack gap={0}>
              <Title>{getFormattedName(defaultProfile.name)}</Title>
              <Text c="dimmed">{defaultProfile.username}</Text>
            </Stack>
            <Group ml="auto">
              <Tooltip label={t("profile:editProfile")} withArrow>
                <ActionIcon
                  aria-label={t("profile:editProfile")}
                  onClick={() =>
                    void router.push(
                      `/${locale}/profile/edit?uuid=${defaultProfile.uuid}`,
                    )
                  }
                  variant="filled"
                >
                  <IconEdit />
                </ActionIcon>
              </Tooltip>
            </Group>
          </Group>
          <Paper>
            <Text
              fs={defaultProfile.bio ? "" : "italic"}
              c={defaultProfile.bio ? "" : "dimmed"}
            >
              {defaultProfile.bio ||
                t("profile:emptyBioPlaceholder", {
                  FIRST_NAME: defaultProfile.name.firstName,
                })}
            </Text>
          </Paper>
          <Divider />
          <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }}>
            <Stagger>
              <Paper withBorder p="md">
                <Stat text={t("stats.darts")} value={stats.thrownDarts} />
              </Paper>
              <Paper withBorder p="md">
                <Stat
                  text={t("stats.180s")}
                  value={stats.thrownOneHundredAndEighty}
                />
              </Paper>
              <Paper withBorder p="md">
                <Stat text={t("stats.matches")} value={stats.playedMatches} />
              </Paper>
              <Paper withBorder p="md">
                <Stat
                  text={t("stats.trainings")}
                  value={stats.playedTrainings}
                />
              </Paper>
              <Paper withBorder p="md">
                <Stat
                  text={t("stats.avg")}
                  decimalScale={2}
                  value={stats.average}
                />
              </Paper>
            </Stagger>
          </SimpleGrid>
          <SimpleGrid cols={{ base: 3 }}>
            <Paper withBorder p="md">
              <Stat text={t("profile:wins")} value={summary.wins} />
            </Paper>
            <Paper withBorder p="md">
              <Stat text={t("profile:losses")} value={summary.losses} />
            </Paper>
            <Paper withBorder p="md">
              <Stat
                text={t("profile:winRate")}
                value={summary.winRate}
                suffix=" %"
              />
            </Paper>
          </SimpleGrid>
          <Divider />
          <Group justify="space-between">
            <Title order={3}>{t("profile:recentMatches")}</Title>
            <Button
              variant="subtle"
              size="compact-sm"
              onClick={() => void router.push(`/${locale}/history`)}
            >
              {t("profile:showAllMatches")}
            </Button>
          </Group>
          {matches === undefined ? (
            <Stack gap="xs">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} height={56} />
              ))}
            </Stack>
          ) : (
            <RecentMatches
              matches={ownMatches.slice(0, RECENT_MATCH_COUNT)}
              profileUuid={defaultProfile.uuid}
              onOpen={(match) => {
                setMatchStorage(match);
                void router.push(`/${locale}/match/view`);
              }}
            />
          )}
        </Stack>
      </Paper>
    </DefaultLayout>
  );
};

export default ProfileIndexPage;

export const getStaticProps = makeStaticProperties([
  "common",
  "profile",
  "match",
]);

export { getStaticPaths } from "@/lib/getStatic";
