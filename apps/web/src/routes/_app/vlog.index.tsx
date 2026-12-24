import { createFileRoute } from "@tanstack/react-router";
import { parseDay } from "@tokuly/core/format";
import { VlogsScreen } from "#/features/moments/vlogs-screen";

interface VlogsSearch {
  tab?: "mine";
  /** The day of one's own shown (`YYYY-MM-DD`); today without it. */
  day?: string;
}

export const Route = createFileRoute("/_app/vlog/")({
  validateSearch: ({ tab, day }: Record<string, unknown>): VlogsSearch =>
    tab === "mine" ? { tab, ...(typeof day === "string" && parseDay(day) && { day }) } : {},
  component: VlogsRoute,
});

function VlogsRoute() {
  const { tab = "friends", day } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <VlogsScreen
      tab={tab}
      onTabChange={(next) =>
        void navigate({ search: next === "mine" ? { tab: next } : {}, replace: true })
      }
      day={day}
      onDayChange={(date) =>
        void navigate({
          search: { tab: "mine", ...(date && { day: date }) },
          replace: true,
          resetScroll: false,
        })
      }
    />
  );
}
