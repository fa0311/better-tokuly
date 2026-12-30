import { toMillis } from "@tokuly/api";
import { UserLink, UserRow } from "#/components/identity";
import { Dialog } from "#/components/ui/dialog";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import type { SheetPlace } from "#/lib/visit";
import { useStoryViewers } from "./api";

/** Who watched one of the viewer's own stories and how they reacted, most recent first. */
export function ViewersDialog({
  storyId,
  onClose,
  onLeave,
  place,
}: {
  storyId: string;
  onClose(): void;
  /** For the page of one of them. */
  onLeave(): void;
  place?: SheetPlace;
}) {
  const { t, i18n } = useTranslation("stories");
  const query = useStoryViewers(storyId);
  const viewers = query.data?.pages.flatMap((page) => page.viewers) ?? [];
  const totals = query.data?.pages[0];

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("viewers.title")}
      place={place}
      description={
        totals
          ? t("viewers.summary", { views: totals.viewCount, reactions: totals.reactionCount })
          : undefined
      }
    >
      {notRead(query) ? (
        <NotRead
          query={query}
          loading={
            <div className="flex flex-col gap-2">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          }
        />
      ) : viewers.length === 0 ? (
        <EmptyState emoji="👀" title={t("viewers.empty")} body={t("viewers.emptyBody")} />
      ) : (
        <ul className="flex flex-col" data-testid="story-viewers">
          {viewers.map(
            (viewer) =>
              viewer.user && (
                <li key={viewer.user.id}>
                  <UserLink
                    user={viewer.user}
                    onClick={onLeave}
                    className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-surface-2"
                  >
                    <UserRow
                      user={viewer.user}
                      link={false}
                      detail={compactAge(i18n, toMillis(viewer.viewedAt))}
                      className="flex-1"
                    />
                    {viewer.reaction && (
                      <span
                        className="text-2xl leading-none"
                        role="img"
                        aria-label={t("viewers.reacted", { emoji: viewer.reaction })}
                      >
                        {viewer.reaction}
                      </span>
                    )}
                  </UserLink>
                </li>
              ),
          )}
          <LoadMore query={query} />
        </ul>
      )}
    </Dialog>
  );
}
