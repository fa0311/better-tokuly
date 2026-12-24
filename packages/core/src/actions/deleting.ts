import type { PostKind } from "../map";

/** What can be deleted wherever it is shown; a stream is kept or deleted in the studio, with its recording. */
export type DeletablePost = Exclude<PostKind, "stream">;

export const deletable = (kind: PostKind): kind is DeletablePost => kind !== "stream";

/** Deleting a post, in each kind's own words: what is asked, what follows, and that it is done. */
export const DELETING = {
  note: { title: "notes:delete.title", body: "notes:delete.body", done: "notes:toast.deleted" },
  story: {
    title: "stories:viewer.deleteTitle",
    body: "stories:viewer.deleteBody",
    done: "stories:viewer.deleted",
  },
  moment: {
    title: "moments:card.deleteTitle",
    body: "moments:card.deleteBody",
    done: "moments:card.deleted",
  },
  vlog: {
    title: "moments:vlog.detail.deleteTitle",
    body: "moments:vlog.detail.deleteBody",
    done: "moments:vlog.detail.deleted",
  },
  short: {
    title: "shorts:studio.deleteTitle",
    body: "shorts:studio.deleteBody",
    done: "shorts:studio.deleted",
  },
  video: {
    title: "video:studio.confirmDelete",
    body: "video:studio.confirmDeleteBody",
    done: "video:studio.toast.deleted",
  },
} as const satisfies Record<DeletablePost, object>;
