import { useQueryClient } from "@tanstack/react-query";
import { Outlet } from "@tanstack/react-router";
import { isNotFound } from "@tokuly/api";
import { canRead, isFollowable, rereadCommunity } from "@tokuly/core/community";
import { useEffect } from "react";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, Page } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { useCreateSubject } from "#/features/create/store";
import { realtime } from "#/lib/realtime";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { NS, useCommunity } from "./api";
import { CommunityContext } from "./context";
import { FrontDoor } from "./front-door";

/**
 * Frame of every page of one community: loads it, keeps it and its boards
 * live, and decides what the visitor gets — the pages (`<Outlet>`), or the
 * front door when the community is only for members.
 */
export function CommunityLayout({ handle }: { handle: string }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const query = useCommunity(handle);
  const community = query.data;
  const roles = useMe()?.roles;
  const readable = canRead(community ?? undefined, roles);
  const communityId = community?.id;
  const follows = isFollowable(community);
  const refetch = query.refetch;
  useCreateSubject(() => (readable ? { community: community?.handle } : {}));

  // Board and calendar events of this community arrive while one of its pages is open.
  useEffect(() => {
    if (!communityId || !follows) return;
    const { release } = realtime().subscribe(`community:${communityId}`, {
      // In effect (first, or again after a gap): its board, and a thread or event open on its own
      // address, as read before may lack what was posted in between.
      onSubscribed: () => void rereadCommunity(queryClient, communityId),
      // Removed, banned, or the community closed: read it again, which shows the front door
      // (or "not found") instead of the board.
      onRevoked: () => void refetch(),
    });
    realtime().start();
    return release;
  }, [communityId, follows, refetch, queryClient]);

  if (query.isPending) return <PaneSpinner />;
  if (!community) {
    return (
      <Page title={t("title")} back="/communities">
        {query.error && !isNotFound(query.error) ? (
          <LoadFailed error={query.error} retry={() => void query.refetch()} namespace={NS} />
        ) : (
          <EmptyState emoji="🫥" title={t("notFound.title")} body={t("notFound.body")} />
        )}
      </Page>
    );
  }
  return (
    <CommunityContext.Provider value={community}>
      {readable ? <Outlet /> : <FrontDoor />}
    </CommunityContext.Provider>
  );
}
