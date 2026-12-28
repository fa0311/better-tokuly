import {
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { notify } from "@tokuly/api";
import {
  type InboxFilter,
  type InboxPages,
  inboxQuery,
  NOTHING_UNREAD,
  rereadInbox,
  storeUnread,
  type Unread,
  unreadQuery,
  updateInboxLists,
  withRead,
  withRemoved,
} from "@tokuly/core/notifications";
import { api } from "#/lib/api";

export const inboxClient = () => api().service(notify.InboxService);

/** The unread counts: fetched once; every inbox answer and realtime event then carries them. */
export function useUnread(): Unread {
  return useQuery(unreadQuery(inboxClient)).data ?? NOTHING_UNREAD;
}

/** One view of the inbox, newest first, paged. */
export function useInbox(filter: InboxFilter) {
  const queryClient = useQueryClient();
  return useInfiniteQuery(inboxQuery(inboxClient, queryClient, filter));
}

/**
 * Marks entries read: these, or everything up to the newest one on screen
 * (`upToId`: nothing that arrives meanwhile is swept along unseen), of one
 * category or of all (`""`). Shown at
 * once; a list read while the write was on its way, or a refusal, has the
 * lists read again. Answers how many were unread.
 */
export async function markRead(
  queryClient: QueryClient,
  target: { ids: string[] } | { upToId: string; category: string },
): Promise<number> {
  const sweeping = "upToId" in target;
  const apply = (pages: InboxPages, filter: InboxFilter) =>
    sweeping
      ? withRead(pages, "all", filter, target.category)
      : withRead(pages, new Set(target.ids), filter);
  let reread = updateInboxLists(queryClient, apply);
  try {
    const response = await inboxClient().markRead({
      target: sweeping
        ? { case: "upToId", value: target.upToId }
        : { case: "ids", value: { ids: target.ids } },
      category: sweeping ? target.category : "",
    });
    storeUnread(queryClient, response.unread);
    reread = sweeping || updateInboxLists(queryClient, apply) || reread;
    return response.markedCount;
  } catch (error) {
    reread = true;
    throw error;
  } finally {
    if (reread) rereadInbox(queryClient);
  }
}

/**
 * Deletes everything, or everything read, of a category or of all (`""`): gone from the lists at
 * once, which are then read again (what arrived meanwhile may be gone too, or a refusal brings it
 * back). Answers with how many were deleted.
 */
export async function clearNotifications(
  queryClient: QueryClient,
  target: { category: string; readOnly: boolean },
): Promise<number> {
  updateInboxLists(queryClient, (pages) => withRemoved(pages, target));
  try {
    const response = await inboxClient().clearNotifications(target);
    storeUnread(queryClient, response.unread);
    return response.deletedCount;
  } finally {
    rereadInbox(queryClient);
  }
}

/**
 * Deletes entries, as the web's row menu does: gone from every list at once; a refusal has the
 * lists read again, which brings them back.
 */
export async function removeNotifications(queryClient: QueryClient, ids: string[]): Promise<void> {
  const removed = new Set(ids);
  const apply = (pages: InboxPages) => withRemoved(pages, removed);
  let reread = updateInboxLists(queryClient, apply);
  try {
    const response = await inboxClient().deleteNotifications({ notificationIds: ids });
    storeUnread(queryClient, response.unread);
    reread = updateInboxLists(queryClient, apply) || reread;
  } catch (error) {
    reread = true;
    throw error;
  } finally {
    if (reread) rereadInbox(queryClient);
  }
}
