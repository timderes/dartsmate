import { useTranslation } from "next-i18next/pages";
import FadeIn from "@/components/motion/FadeIn";
import { makeStaticProperties } from "@/lib/getStatic";
import DefaultLayout from "@/components/layouts/Default";
import deleteMatchFromDatabase from "@/lib/db/matches/deleteMatch";
import { useMemo, useState } from "react";
import type { Match } from "@/types/match";
import {
  ActionIcon,
  Badge,
  Button,
  EmptyState,
  Group,
  Paper,
  SegmentedControl,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import ProfileAvatar from "@/components/content/ProfileAvatar";
import {
  IconFileUnknown,
  IconFilterOff,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { getLocaleDate } from "@/utils/misc/getLocalDate";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useSessionStorage } from "@mantine/hooks";
import { useRouter } from "next/router";
import SharedConfirmModalProps from "@/utils/modals/sharedConfirmModalProps";
import { APP_SHELL } from "@/utils/constants";
import useAllMatches from "@/hooks/useAllMatches";
import useDefaultProfile from "@/hooks/getDefaultProfile";
import MatchOutcomeBadge from "@/components/content/history/MatchOutcomeBadge";
import Stat from "@/components/content/Stat";
import {
  DEFAULT_HISTORY_FILTER,
  collectModes,
  collectOpponents,
  filterMatches,
  getMatchOutcome,
  getOpponents,
  isFilterActive,
  sortNewestFirst,
  summarizeMatches,
  type HistoryFilter,
  type ResultFilter,
} from "@/lib/history/matchHistory";
import getFormattedName from "@/utils/misc/getFormattedName";

const HistoryPage = () => {
  const {
    t,
    i18n: { language: locale },
  } = useTranslation();

  const [matches, setMatches] = useAllMatches();
  const defaultProfile = useDefaultProfile();
  const profileUuid = defaultProfile?.uuid;
  const [filter, setFilter] = useState<HistoryFilter>(DEFAULT_HISTORY_FILTER);

  const [, setMatchStorage] = useSessionStorage<Match | undefined>({
    key: "currentMatch",
    defaultValue: undefined,
  });

  const router = useRouter();

  const sorted = useMemo(() => sortNewestFirst(matches ?? []), [matches]);
  const visible = useMemo(
    () => filterMatches(sorted, filter, profileUuid),
    [sorted, filter, profileUuid],
  );
  const summary = useMemo(
    () => summarizeMatches(visible, profileUuid),
    [visible, profileUuid],
  );
  const opponentOptions = useMemo(
    () => [
      { value: "all", label: t("match:history.filters.all") },
      ...collectOpponents(sorted, profileUuid).map((player) => ({
        value: player.uuid,
        label: player.username,
      })),
    ],
    [sorted, profileUuid, t],
  );
  const modeOptions = useMemo(
    () => [
      { value: "all", label: t("match:history.filters.all") },
      ...collectModes(sorted).map((mode) => ({
        value: String(mode),
        label: String(mode),
      })),
    ],
    [sorted, t],
  );

  const handleDeleteMatch = (uuid: Match["uuid"]) => {
    modals.openConfirmModal({
      title: t("match:modals.deleteMatchTitle"),
      children: <Text size="sm">{t("match:modals.deleteMatchText")}</Text>,
      labels: {
        confirm: t("confirm"),
        cancel: t("cancel"),
      },
      onConfirm: () => {
        void deleteMatchFromDatabase(uuid).then(() => {
          setMatches((prev) => prev?.filter((match) => match.uuid !== uuid));
          notifications.show({
            title: t("match:notifications.successDeleteMatchTitle"),
            message: t("match:notifications.successDeleteMatchText", {}),
          });
        });
      },
      ...SharedConfirmModalProps,
    });
  };

  const handleOpenMatch = (match: Match) => {
    setMatchStorage(match);
    void router.push(`/${locale}/match/view`);
  };

  const rows = visible.map((match, index) => {
    const opponents = getOpponents(match, profileUuid);
    const shown = opponents.length > 0 ? opponents : match.players;
    return (
      <Table.Tr
        key={match.uuid}
        className="dm-enter"
        style={
          {
            "--dm-delay": `${Math.min(index * 30, 400)}ms`,
          } as React.CSSProperties
        }
      >
        <Table.Td>{getLocaleDate(match.createdAt)}</Table.Td>
        <Table.Td>
          <Group gap="xs">
            <Text size="sm">
              {t("match:displayName", {
                score: match.initialScore,
                checkout: match.matchCheckout,
              })}
            </Text>
            {match.legs > 1 || match.sets > 1 ? (
              <Badge variant="outline" size="sm" color="gray">
                {match.sets > 1
                  ? `${match.sets} ${t("set", { count: match.sets })} · `
                  : ""}
                {match.legs} {t("leg", { count: match.legs })}
              </Badge>
            ) : null}
          </Group>
        </Table.Td>
        <Table.Td>
          <Group gap="xs" wrap="nowrap">
            {shown.slice(0, 3).map((player) => (
              <ProfileAvatar key={player.uuid} profile={player} size="sm" />
            ))}
            <Text size="sm" lineClamp={1}>
              {shown
                .map(
                  (player) => getFormattedName(player.name) || player.username,
                )
                .join(", ")}
            </Text>
          </Group>
        </Table.Td>
        <Table.Td>
          <Group gap="xs">
            <MatchOutcomeBadge outcome={getMatchOutcome(match, profileUuid)} />
            {match.players.map((player) => (
              <Text
                key={player.uuid}
                size="xs"
                c={player.isWinner ? undefined : "dimmed"}
                fw={player.isWinner ? 700 : 400}
              >
                {player.legsWon}
              </Text>
            ))}
          </Group>
        </Table.Td>
        <Table.Td>
          <Group gap={4} wrap="nowrap" justify="flex-end">
            <Tooltip label={t("match:history.open")} withArrow>
              <ActionIcon
                variant="default"
                aria-label={t("match:history.open")}
                onClick={() => handleOpenMatch(match)}
              >
                <IconSearch size={16} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label={t("match:history.delete")} withArrow>
              <ActionIcon
                variant="default"
                color="red"
                aria-label={t("match:history.delete")}
                onClick={() => handleDeleteMatch(match.uuid)}
              >
                <IconTrash size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Table.Td>
      </Table.Tr>
    );
  });

  const renderContent = () => {
    if (matches === undefined) {
      return (
        <Stack>
          <Skeleton height={72} />
          <Skeleton height={44} />
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} height={40} />
          ))}
        </Stack>
      );
    }

    if (matches.length === 0) {
      return (
        <FadeIn>
          <EmptyState
            title={t("match:historyEmptyState.title")}
            description={t("match:historyEmptyState.text")}
            icon={<IconFileUnknown size={64} style={{ opacity: 0.6 }} />}
          />
        </FadeIn>
      );
    }

    return (
      <Stack>
        <SimpleGrid cols={{ base: 2, sm: 4 }}>
          <Paper withBorder p="sm">
            <Stat
              text={t("match:history.summary.played")}
              value={summary.played}
            />
          </Paper>
          <Paper withBorder p="sm">
            <Stat text={t("match:history.summary.wins")} value={summary.wins} />
          </Paper>
          <Paper withBorder p="sm">
            <Stat
              text={t("match:history.summary.losses")}
              value={summary.losses}
            />
          </Paper>
          <Paper withBorder p="sm">
            <Stat
              text={t("match:history.summary.winRate")}
              value={summary.winRate}
              suffix=" %"
            />
          </Paper>
        </SimpleGrid>

        <Group align="flex-end" gap="md">
          <Select
            label={t("match:history.filters.opponent")}
            data={opponentOptions}
            value={filter.opponent}
            allowDeselect={false}
            searchable
            onChange={(value) =>
              setFilter((f) => ({ ...f, opponent: value ?? "all" }))
            }
          />
          <Select
            label={t("match:history.filters.mode")}
            data={modeOptions}
            value={filter.mode}
            allowDeselect={false}
            w={140}
            onChange={(value) =>
              setFilter((f) => ({ ...f, mode: value ?? "all" }))
            }
          />
          <Stack gap={4}>
            <Text size="sm" fw={500}>
              {t("match:history.filters.result")}
            </Text>
            <SegmentedControl
              value={filter.result}
              onChange={(value) =>
                setFilter((f) => ({ ...f, result: value as ResultFilter }))
              }
              data={[
                { value: "all", label: t("match:history.filters.all") },
                { value: "won", label: t("match:history.outcome.won") },
                { value: "lost", label: t("match:history.outcome.lost") },
                {
                  value: "aborted",
                  label: t("match:history.outcome.aborted"),
                },
              ]}
            />
          </Stack>
          {isFilterActive(filter) ? (
            <Button
              variant="subtle"
              leftSection={<IconFilterOff size={16} />}
              onClick={() => setFilter(DEFAULT_HISTORY_FILTER)}
            >
              {t("match:history.filters.reset")}
            </Button>
          ) : null}
        </Group>

        {visible.length === 0 ? (
          <FadeIn>
            <EmptyState
              title={t("match:history.filters.noResultsTitle")}
              description={t("match:history.filters.noResultsText")}
              icon={<IconFilterOff size={64} style={{ opacity: 0.6 }} />}
            />
          </FadeIn>
        ) : (
          <Table
            horizontalSpacing="sm"
            highlightOnHover
            stickyHeader
            stickyHeaderOffset={APP_SHELL.HEADER_HEIGHT}
            withTableBorder
          >
            <Table.Thead>
              <Table.Tr>
                <Table.Th>{t("date")}</Table.Th>
                <Table.Th>{t("match")}</Table.Th>
                <Table.Th>{t("player")}</Table.Th>
                <Table.Th>{t("match:matchResult")}</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>{rows}</Table.Tbody>
          </Table>
        )}
      </Stack>
    );
  };

  return (
    <DefaultLayout withNavbarOpen>
      <Stack>
        <Title>{t("routes.history")}</Title>
        {renderContent()}
      </Stack>
    </DefaultLayout>
  );
};

export default HistoryPage;

export const getStaticProps = makeStaticProperties(["common", "match"]);

export { getStaticPaths } from "@/lib/getStatic";
