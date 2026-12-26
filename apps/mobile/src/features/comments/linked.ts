import { useQuery } from "@tanstack/react-query";
import type { Subject } from "@tokuly/core/engagement";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { notThere } from "#/lib/errors";
import { linkedCommentQuery } from "./data";

/** The comment one of the mounted threads is taking off the address: a feed can hold a short twice. */
let taking: string | undefined;

/**
 * The comment the screen's address leads to (`?comment=<id>`, as the server publishes a comment),
 * when it is one of `subject`'s: read before anything is shown, then taken off the address, so one
 * thread opens at it, once, and the same address works again later. `dismiss` lets go of it.
 */
export function useLinkedComment(subject: Subject) {
  const { comment: asked } = useLocalSearchParams<{ comment?: string }>();
  const [id, setId] = useState<string>();
  const { data, error } = useQuery(linkedCommentQuery(asked ?? id));
  const { comment, parent, subject: on } = data ?? {};
  // A screen can hold the comments of several things (a feed of shorts): the comment is of one.
  const ours = on?.subject?.type === subject.type && on.subject.id === subject.id;
  useEffect(() => {
    if (!asked || !ours || taking === asked) return;
    taking = asked;
    setId(asked);
    router.setParams({ comment: undefined });
    // Free again once it is off the address: the same link works the next time.
    return () => {
      taking = undefined;
    };
  }, [asked, ours]);
  // Deleted or hidden while the thread is open, it goes from the top as it does from the list.
  const linked =
    id && comment && ours && !notThere(error)
      ? { root: parent ?? comment, reply: parent && comment }
      : undefined;
  return { taken: id, linked, dismiss: () => setId(undefined) };
}
