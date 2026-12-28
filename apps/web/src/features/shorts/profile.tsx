import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { FeedContext } from "@tokuly/core/shorts";
import { ChevronRight } from "lucide-react";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { listQuery } from "./lists";
import { ShortTile } from "./short-tile";

/**
 * The shorts of a person on their profile, across their channels, as the
 * viewer may see them (`ListUserShorts`: friends-only ones for friends,
 * nothing for someone in a block relation). A tile opens the swipe feed
 * over the same list. "See all" leads to the channel when they all come
 * from one.
 */
function ProfileShorts({ user, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("shorts");
  const context: FeedContext = { kind: "user", key: user.id };
  const query = useInfiniteQuery({ ...listQuery(context), staleTime: 60_000 });
  const list = (query.data?.pages ?? []).flatMap((page) => page.entries);
  if (notRead(query))
    return <NotRead query={query} namespace="shorts" loading={<Skeleton className="h-48" />} />;
  if (list.length === 0)
    return isSelf ? (
      <Nothing of="ownShorts" />
    ) : (
      <EmptyState emoji="🎬" title={t("profile.empty")} />
    );
  const handles = new Set(list.map(({ short }) => short.channel?.handle ?? ""));
  const handle = handles.size === 1 ? ([...handles][0] ?? "") : "";

  return (
    <section aria-label={t("profile.title")} data-testid="profile-shorts">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {list.map(({ short }) => (
          <ShortTile key={short.id} short={short} context={context} />
        ))}
      </div>
      <LoadMore query={query} />
      {handle && (
        <Link
          to="/c/$handle/$tab"
          params={{ handle, tab: "shorts" }}
          className="mt-3 flex min-h-11 items-center justify-center gap-1 text-sm font-bold text-ink-soft hover:text-ink"
        >
          {t("profile.all")}
          <ChevronRight className="size-4" />
        </Link>
      )}
    </section>
  );
}

export default [
  { id: "shorts", slot: "tab", order: 40, label: "shorts:profile.title", Component: ProfileShorts },
] satisfies ProfileSection[];
