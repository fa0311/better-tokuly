import { community } from "@tokuly/api";
import { offers } from "../actions";
import type { HandleCheck } from "../profile/rules";
import type { ClientSource } from "../query";
import { uniqueById } from "./model";
import type { ThreadPage } from "./queries";

export type BoardSort = "hot" | "new" | "top";

export const THREAD_SORTS: Record<BoardSort, community.ThreadSort> = {
  hot: community.ThreadSort.HOT,
  new: community.ThreadSort.NEW,
  top: community.ThreadSort.TOP,
};

export type DirectorySortKey = "members" | "active" | "new";

export const DIRECTORY_SORTS: Record<DirectorySortKey, community.DirectorySort> = {
  members: community.DirectorySort.MEMBERS,
  active: community.DirectorySort.ACTIVE,
  new: community.DirectorySort.NEW,
};

/** A board as it is read: its pinned threads, and the list. The hot order moves meanwhile: a later page may repeat a thread. */
export const boardOf = (pages: readonly ThreadPage[] | undefined) => ({
  pinned: pages?.[0]?.pinned,
  threads: pages && uniqueById(pages.flatMap((page) => page.items)),
});

/**
 * What waits in the viewer's communities: one per community with something unread, and for its staff
 * the join requests and hidden posts to decide about.
 */
export const waitingInCommunities = (mine: readonly community.Community[] | undefined): number =>
  (mine ?? []).reduce(
    (sum, { viewer }) =>
      sum +
      (viewer?.hasUnread ? 1 : 0) +
      (viewer?.pendingRequestCount ?? 0) +
      (viewer?.reviewQueueCount ?? 0),
    0,
  );

/** Whether a community may take a handle (a namespace of its own): the reason it may not. */
export const communityHandleCheck =
  (client: ClientSource<typeof community.CommunityService>): HandleCheck =>
  async (handle, signal) => {
    const { available, reason } = await client().checkHandle({ handle }, { signal });
    return available ? undefined : reason || "HANDLE_INVALID";
  };

/** What the viewer is offered on a community's page; `channels` are missing until they are read. */
export const communityOffers = (
  { handle, viewer, visibility }: community.Community,
  channels: readonly community.Channel[] | undefined,
  client: "web" | "app",
) =>
  offers(
    "community",
    { handle },
    {
      viewer,
      visibility,
      posts: channels ? channels.some((channel) => channel.canPost) : "unknown",
      now: Date.now(),
    },
    { surface: "page", client },
  );
