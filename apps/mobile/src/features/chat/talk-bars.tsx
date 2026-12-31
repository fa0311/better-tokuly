import { useInfiniteQuery } from "@tanstack/react-query";
import { type chat, toMillis } from "@tokuly/api";
import {
  callToJoin,
  isSecret,
  pinnedQuery,
  povWaiting,
  TALK_BARS,
  type TalkBar,
} from "@tokuly/core/chat";
import type { ReactNode } from "react";
import { UnderHead } from "#/components/under-head";
import { useNowUntil } from "#/lib/clock";
import { CallBanner } from "./calls/banner";
import { useActiveCallId } from "./calls/session";
import { messageClient } from "./data";
import { useLive } from "./live";
import { PinnedBar } from "./pinned-bar";
import { PovBanner } from "./pov";
import { SecretBanner } from "./secret/banner";

/** The bars between the head and the messages, those that are there now, and the messages under them. */
export function UnderTalkHead({
  conversation,
  myId,
  asks,
  onJump,
  children,
}: {
  conversation: chat.Conversation;
  myId: string;
  /** Whoever wrote waits for an answer to whether they may: that says whether the talk is secret. */
  asks: boolean;
  onJump(messageId: string): void;
  children(room: number): ReactNode;
}) {
  const { id, activeCallId } = conversation;
  const secret = isSecret(conversation);
  const running = useLive((state) => (activeCallId ? state.calls[activeCallId] : undefined));
  // One that runs says by itself that there are calls here.
  const call = callToJoin(conversation, running, useActiveCallId());
  const asked = useLive((state) => state.openPov[id]);
  const now = useNowUntil(asked && toMillis(asked.expiresAt));
  const request = povWaiting(asked, myId, now);
  // Unread is quiet: the bar is a shortcut to the list of pins, which says it.
  // The server cannot pin what a secret talk says.
  const pinned = useInfiniteQuery({ ...pinnedQuery(messageClient, id), enabled: !secret });
  const pins = pinned.data?.pages.flatMap((page) => page.messages) ?? [];
  const bars: Record<TalkBar, ReactNode> = {
    secret: secret && !asks && <SecretBanner conversation={conversation} myId={myId} />,
    call: call && <CallBanner call={call} />,
    pov: request && <PovBanner request={request} myId={myId} onOpen={onJump} />,
    pinned: pins.length > 0 && (
      <PinnedBar conversation={conversation} messages={pins} myId={myId} />
    ),
  };
  return <UnderHead over={TALK_BARS.map((bar) => bars[bar])}>{children}</UnderHead>;
}
