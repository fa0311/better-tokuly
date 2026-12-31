import { useQueryClient } from "@tanstack/react-query";
import type { chat, common } from "@tokuly/api";
import {
  accountPerson,
  arrivedAfter,
  buildRows,
  goneRowsAfter,
  goneRowsNear,
  NO_GONE_ROWS,
  OPENS_BEHIND_MS,
  opensBehind,
  type Row,
  reachedSeq,
  stillThere,
  viewerIdIn,
  viewerIn,
} from "@tokuly/core/chat";
import { useEffect, useMemo, useState } from "react";
import { notRead } from "#/components/page";
import { pager, useTimeline, useUnreadOf } from "./data";
import { previewMessage, useOutgoing } from "./outbox";
import type { Shown } from "./secret/shown";
import type { Missed } from "./summary";

/**
 * The rows of an open conversation and the paging around them: the held
 * timeline plus the messages still on their way, "unread from here" placed
 * where the reader had read to when it opened, older pages at the top and
 * newer ones (on the way back from the history) at the bottom. The pager
 * never asks for the same page twice at once, so scrolling may call freely.
 */
export function useMessageWindow(
  conversationId: string,
  conversation: chat.Conversation | undefined,
  /** The viewer's account; what they send here is from who they are to the others. */
  account: common.UserSummary,
  /** How its messages are shown (`useShown`). */
  shown: Shown,
) {
  const queryClient = useQueryClient();
  const timeline = useTimeline(conversationId);
  const outgoing = useOutgoing(conversationId);
  const lastSeq = conversation?.lastSeq ?? 0n;
  // More was said than the held window has, and it is on its way: the list opens once it is there.
  const [late, setLate] = useState(false);
  const [settled, setSettled] = useState(false);
  const behind = !settled && !late && opensBehind(timeline.data, lastSeq, timeline.fetchStatus);
  if (!settled && timeline.data && !behind) setSettled(true);
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), OPENS_BEHIND_MS);
    return () => clearTimeout(timer);
  }, []);
  const loaded = behind ? undefined : timeline.data;

  // Where the reader had read to when the conversation opened (`null`: nothing was unread); settled
  // once, before the first rows.
  const [missed, setMissed] = useState<Missed | null | undefined>(undefined);
  const unread = useUnreadOf(conversation);
  if (missed === undefined && loaded && conversation)
    setMissed(unread.count > 0 ? { after: unread.readSeq, count: unread.count } : null);

  // What disappears while the conversation is open leaves its room: nothing being read moves.
  const [gone, setGone] = useState(NO_GONE_ROWS);
  if (loaded && gone.seen !== loaded.messages) setGone(goneRowsAfter(gone, loaded.messages));

  const messages = useMemo(() => shown.of(loaded), [shown.of, loaded]);
  const sender = useMemo(
    () => (conversation ? viewerIn(conversation, account) : accountPerson(account)),
    [conversation, account],
  );
  const myId = viewerIdIn(conversation, account.id);
  const rows: Row[] = useMemo(
    () =>
      buildRows(messages, {
        gone: gone.rows,
        // Messages on their way are drawn at the live end only.
        pending: loaded?.hasNewer ? [] : outgoing.map((item) => previewMessage(item, sender)),
        unreadAfterSeq: missed?.after,
        myId,
      }),
    [messages, loaded, gone.rows, outgoing, missed, sender, myId],
  );

  // A message that arrived while the first page was loading had nowhere to go: fetch it now.
  const missingUpTo =
    loaded !== undefined && !loaded.hasNewer && reachedSeq(loaded) < lastSeq ? lastSeq : null;
  useEffect(() => {
    if (missingUpTo !== null) void pager.catchUp(queryClient, conversationId).catch(() => {});
  }, [missingUpTo, conversationId, queryClient]);

  return {
    rows,
    timeline,
    /** Nothing to show yet, not even a message on its way. */
    unread: (notRead(timeline) || behind) && rows.length === 0,
    /** The first messages are there, but what they say, or "unread from here", is not known yet. */
    settling: loaded !== undefined && (missed === undefined || shown.reading),
    missed,
    hasOlder: loaded?.hasOlder ?? false,
    hasNewer: loaded?.hasNewer ?? false,
    /** How many the others sent after `seq`. */
    arrivedAfter: (seq: bigint) => arrivedAfter(messages, seq, myId),
    /** The newest message that is drawn: one that is still being decrypted is not read yet. */
    newest: messages.findLast((message) => message.seq > 0n),
    /** The message a box answers or edits, until it disappears or is unsent. */
    stillThere: (message: chat.Message | undefined) => stillThere(message, loaded?.messages ?? []),
    /** Closes the rooms of messages that disappeared which are not among the rows in view and next to it. */
    keepNear: (keys: ReadonlySet<string>) => setGone((held) => goneRowsNear(held, keys)),
    loadOlder: () => {
      if (loaded?.hasOlder) void pager.loadOlder(queryClient, conversationId).catch(() => {});
    },
    showNewest: () => pager.showNewest(queryClient, conversationId),
    loadNewer: () => {
      if (loaded?.hasNewer) void pager.loadNewer(queryClient, conversationId).catch(() => {});
    },
  };
}
