import { useQuery } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { journal } from "@tokuly/core/query";
import { useCommentInAddress } from "./address";
import { commentClient, commentKeys } from "./api";

/**
 * The comment the page's address leads to (`?comment=<id>`, as the server publishes a comment), when
 * it is one of `subject`'s: a page can hold the comments of several things (a feed of shorts).
 * `pending` until that is known.
 */
export function useLinkedComment(subject: Subject) {
  const id = useCommentInAddress();
  // `null` once the comment left public view (`dropFocused`).
  const { data, isLoading } = useQuery<engagement.GetCommentResponse | null>({
    queryKey: commentKeys.focused(id ?? ""),
    queryFn: ({ signal }) => commentClient().getComment({ commentId: id ?? "" }, { signal }),
    persister: journal,
    enabled: Boolean(id),
    retry: false,
  });
  const on = data?.subject?.subject;
  const ours = on?.type === subject.type && on.id === subject.id;
  return {
    pending: isLoading,
    root: ours ? (data?.parent ?? data?.comment) : undefined,
    reply: ours && data?.parent ? data.comment : undefined,
  };
}
