import { Page } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { StatsPanel } from "./stats-panel";

/** `/history?tab=stats`: how far and how often, over a week, a month, a year or ever. */
export function HistoryScreen() {
  const { t } = useTranslation("lookback");
  return (
    <Page title={t("numbers")} back={{ fallback: "/lookback" }}>
      <StatsPanel />
    </Page>
  );
}
