import { Badge } from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import type { MatchOutcome } from "@/lib/history/matchHistory";

const COLORS: Record<MatchOutcome, string> = {
  won: "green",
  lost: "red",
  aborted: "gray",
  open: "yellow",
};

const MatchOutcomeBadge = ({ outcome }: { outcome: MatchOutcome }) => {
  const { t } = useTranslation();
  return (
    <Badge color={COLORS[outcome]} variant="light">
      {t(`match:history.outcome.${outcome}`)}
    </Badge>
  );
};

export default MatchOutcomeBadge;
