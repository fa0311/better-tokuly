import { createFileRoute } from "@tanstack/react-router";
import { parseDay } from "@tokuly/core/format";
import { VlogsScreen } from "#/features/moments/vlogs-screen";

interface VlogsSearch {
  tab?: "groups" | "mine";
  /** The group chat shown (its conversation); the one with the latest vlog without it. */
  group?: string;
  /** The day of one's own shown (`YYYY-MM-DD`); today without it. */
  day?: string;
}

export const Route = createFileRoute("/_app/vlog/")({
  validateSearch: ({ tab, group, day }: Record<string, unknown>): VlogsSearch => {
    if (tab === "groups") return { tab, ...(typeof group === "string" && group && { group }) };
    if (tab === "mine") return { tab, ...(typeof day === "string" && parseDay(day) && { day }) };
    return {};
  },
  component: VlogsRoute,
});

function VlogsRoute() {
  const { tab = "friends", group, day } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <VlogsScreen
      tab={tab}
      onTabChange={(next) =>
        void navigate({ search: next === "friends" ? {} : { tab: next }, replace: true })
      }
      group={group}
      onGroupChange={(chosen) =>
        void navigate({
          search: { tab: "groups", group: chosen },
          replace: true,
          resetScroll: false,
        })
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
