import type { PostKind } from "../map";

/** What can be deleted wherever it is shown; a stream is kept or deleted in the studio, with its recording, an answer in the box it was asked in. */
export type DeletablePost = Exclude<PostKind, "stream" | "question">;

export const deletable = (kind: PostKind): kind is DeletablePost =>
  kind !== "stream" && kind !== "question";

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

/**
 * Where a person stands once they took away the very thing whose page they are on, in both apps: `back` is
 * the page before, for what is opened out of a list that goes on (a timeline), and `list` where it belonged,
 * for the rest and for a page with none before it. A plan of a community belongs to that community's plans.
 */
export const BELONGED = {
  note: { back: true, list: "/notes" },
  place: { back: false, list: "/places" },
  plan: { back: false, list: "/plans" },
  /** One that only its members can see: the page of any other stays, and offers to join. */
  community: { back: false, list: "/communities" },
} as const;
