import { engagement } from "@tokuly/api";
import { type ClientSource, journal } from "../query";

/** Which of the comments people wrote on the viewer's content are listed; `key` names one in the strings. */
export const RECEIVED_FILTERS = [
  { value: engagement.CommentStatus.UNSPECIFIED, key: "moderation.filter.all" },
  { value: engagement.CommentStatus.PUBLISHED, key: "moderation.filter.published" },
  { value: engagement.CommentStatus.HELD, key: "moderation.filter.held" },
  { value: engagement.CommentStatus.HIDDEN, key: "moderation.filter.hidden" },
] as const;

export const heldCountKey = ["engagement", "comments", "held-count"] as const;

/** How many comments wait for the viewer's review, across everything they own; `reviewQueueChanged` pushes it. */
export const heldCountQuery = (
  client: ClientSource<typeof engagement.CommentModerationService>,
) => ({
  queryKey: heldCountKey,
  queryFn: async ({ signal }: { signal: AbortSignal }) => {
    const asked = { status: engagement.CommentStatus.HELD, page: { limit: 1 } };
    return Number((await client().listReceivedComments(asked, { signal })).heldCount);
  },
  persister: journal,
});
