import { useInfiniteQuery } from "@tanstack/react-query";
import type { common, live } from "@tokuly/api";
import { liveQueries, mayRestrict, viewersOf } from "@tokuly/core/live";
import { Timer } from "lucide-react";
import { useState } from "react";
import { UserRow, useNameOf } from "#/components/identity";
import { Dialog } from "#/components/ui/dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { streamClient } from "../api";
import { ROLE_KEYS } from "../labels";
import { formatCount } from "../parts";
import { RestrictDialog } from "./moderation";

/** Who is watching right now, for the streamer and the channel's moderators. */
export function ViewerList({ stream }: { stream: live.Stream }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("live");
  const me = useMe();
  const streamId = stream.summary?.id ?? "";
  const [restricting, setRestricting] = useState<common.UserSummary | null>(null);
  const query = useInfiniteQuery(liveQueries.viewers(streamClient, streamId));
  const viewers = viewersOf(query.data?.pages ?? []);
  const total = query.data?.pages[0]?.viewerCount ?? 0n;
  // All signed-in viewers, as the server counts them: the list loads them a page at a time.
  const signedIn = query.data?.pages[0]?.signedInCount ?? 0n;
  if (query.isPending) return <PaneSpinner />;
  if (query.isLoadingError)
    return <LoadFailed error={query.error} retry={() => void query.refetch()} namespace="live" />;
  return (
    <div>
      <p className="px-1 pb-2 text-sm font-bold text-ink-soft">
        {t("viewersList.total", {
          formatted: formatCount(total, i18n.language),
          signedIn: formatCount(signedIn, i18n.language),
        })}
      </p>
      {viewers.length === 0 ? (
        <EmptyState
          emoji="👀"
          title={t("viewersList.emptyTitle")}
          body={t("viewersList.emptyBody")}
        />
      ) : (
        <ul className="flex flex-col">
          {viewers.map((viewer) => {
            const user = viewer.user;
            if (!user) return null;
            const roleKey = ROLE_KEYS[viewer.role];
            return (
              <li key={user.id}>
                <UserRow
                  user={user}
                  size="sm"
                  detail={roleKey ? t(`chatRole.${roleKey}`) : undefined}
                  className="px-2 py-2"
                >
                  {mayRestrict(viewer, stream.viewer, me?.user?.id) && (
                    <button
                      type="button"
                      aria-label={t("moderation.restrictUser", { name: nameOf({ user }) })}
                      onClick={() => setRestricting(user)}
                      className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2 hover:text-danger"
                    >
                      <Timer className="size-4" />
                    </button>
                  )}
                </UserRow>
              </li>
            );
          })}
        </ul>
      )}
      <LoadMore query={query} />
      <RestrictDialog
        channelId={stream.summary?.channel?.id ?? ""}
        user={restricting ?? undefined}
        open={restricting !== null}
        onOpenChange={(open) => !open && setRestricting(null)}
      />
    </div>
  );
}

export function ViewersDialog({
  stream,
  open,
  onOpenChange,
}: {
  stream: live.Stream;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("live");
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t("viewersList.title")}>
      {open && <ViewerList stream={stream} />}
    </Dialog>
  );
}
