import { createFileRoute, redirect } from "@tanstack/react-router";
import { parseDay } from "@tokuly/core/format";
import { VlogsScreen } from "#/features/moments/vlogs-screen";

interface VlogsSearch {
  tab?: "groups" | "mine";
  /** The group chat shown (its conversation); the one with the latest vlog without it. */
  group?: string;
  /** A day of one's own (`YYYY-MM-DD`). */
  day?: string;
}

export const Route = createFileRoute("/_app/vlog/")({
  validateSearch: ({ tab, group, day }: Record<string, unknown>): VlogsSearch => {
    if (tab === "groups") return { tab, ...(typeof group === "string" && group && { group }) };
    if (tab === "mine") return { tab, ...(typeof day === "string" && parseDay(day) && { day }) };
    return {};
  },
  // One's own were a tab here: they are a kind of ふりかえり, and of its day.
  beforeLoad: ({ search: { tab, day } }) => {
    if (tab !== "mine") return;
    if (day) throw redirect({ to: "/lookback/$date", params: { date: day }, replace: true });
    throw redirect({ to: "/lookback", search: { kind: "vlog" }, replace: true });
  },
  component: VlogsRoute,
});

function VlogsRoute() {
  const { tab, group } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <VlogsScreen
      tab={tab === "groups" ? tab : "friends"}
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
    />
  );
}
