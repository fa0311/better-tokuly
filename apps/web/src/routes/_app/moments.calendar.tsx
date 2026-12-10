import { createFileRoute } from "@tanstack/react-router";
import { MomentCalendarScreen } from "#/features/moments/calendar-screen";

export const Route = createFileRoute("/_app/moments/calendar")({
  // `month` (`YYYY-MM`): the month to open at, from the year's page; this month without it.
  validateSearch: (search: Record<string, unknown>): { month?: string } =>
    typeof search.month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(search.month)
      ? { month: search.month }
      : {},
  component: CalendarRoute,
});

function CalendarRoute() {
  const { month } = Route.useSearch();
  return <MomentCalendarScreen key={month} open={month} />;
}
