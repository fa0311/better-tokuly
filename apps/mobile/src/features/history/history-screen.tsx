import { Page } from "#/components/page";
import { RecordingOff } from "./recording-off";
import { StatsPanel } from "./stats";

/** `/history?tab=stats`: how far and how often, over a week, a month, a year or ever. */
export function HistoryScreen() {
  return (
    <Page testID="history">
      <RecordingOff />
      <StatsPanel />
    </Page>
  );
}
