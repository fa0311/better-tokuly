import { createFileRoute } from "@tanstack/react-router";
import { LookbackDayScreen } from "#/features/lookback/day-screen";

// `/lookback/<YYYY-MM-DD>`: one day of one's own past.
export const Route = createFileRoute("/_app/lookback/$date")({ component: DayPage });

function DayPage() {
  const { date } = Route.useParams();
  return <LookbackDayScreen key={date} date={date} />;
}
