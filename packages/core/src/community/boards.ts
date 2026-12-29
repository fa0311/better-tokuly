/**
 * What only a community's own pages go by, apart from the index that every signed-in page loads:
 * the orders of its boards and of the directory, its handle, what it offers.
 */
import { community } from "@tokuly/api";
import { offers } from "../actions";
import type { HandleCheck } from "../profile/rules";
import type { ClientSource } from "../query";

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
