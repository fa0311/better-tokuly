import { useVirtualizer } from "@tanstack/react-virtual";
import { chat } from "@tokuly/api";
import type { Row } from "@tokuly/core/chat";
import { embedOf, SITE_CARD } from "@tokuly/core/link-cards";
import { mayHaveOwnLink } from "@tokuly/core/links/names";
import { Timer } from "lucide-react";
import { type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Scroller } from "#/components/ui/scroller";
import { Spinner } from "#/components/ui/spinner";
import { useLinesStay } from "#/components/under-head";
import { usePageEnd } from "#/lib/page-end";
import { useTranslation } from "#/lib/use-translation";
import { watchList } from "#/lib/watch-list";
import type { LeftAt } from "./left-at";
import { MessageItem } from "./message-item";
import { SummaryButton } from "./summary";
import { useChatTimes } from "./text";

/** What the screen can ask of the list. */
export interface MessageListHandle {
  /** Goes to the newest message (after sending, or "jump to latest"). */
  scrollToEnd(): void;
}

/** How close to the end (px) still counts as "at the bottom". */
const END_THRESHOLD = 96;

/** The height of the card under a message, with the gap above it: known by the link alone. */
function cardHeight({ text, linkPreview, encrypted }: chat.Message): number {
  if (encrypted) return 0;
  if (mayHaveOwnLink(text, window.location.origin)) return 120;
  if (!linkPreview) return 0;
  const embed = embedOf(linkPreview.url);
  if (!embed) return SITE_CARD.row + 8;
  return embed.provider === "spotify" ? SITE_CARD.audio + 8 : 320 / SITE_CARD.video + 8;
}

/** A first guess at a row's height, so the scrollbar is roughly right before rows are measured. */
function estimate(row: Row | undefined): number {
  if (!row) return 48;
  if (row.type === "day") return 44;
  if (row.type === "unread") return 40;
  if (row.type === "gone") return 48;
  const { message } = row;
  switch (message.kind) {
    case chat.MessageKind.STAMP:
      return 150;
    case chat.MessageKind.MEDIA:
      return 230;
    case chat.MessageKind.LOCATION:
      return 170;
    case chat.MessageKind.POLL:
      return 90 + (message.poll?.choices.length ?? 0) * 50 + (message.text ? 28 : 0);
    case chat.MessageKind.VIEW_ONCE:
      return 78 + (message.replyTo ? 48 : 0);
    case chat.MessageKind.POV_REQUEST:
      return 200;
    case chat.MessageKind.SYSTEM:
      return 40;
    case chat.MessageKind.CALL:
      return 64;
    default:
      return (
        46 +
        Math.floor(message.text.length / 28) * 22 +
        (message.replyTo ? 48 : 0) +
        cardHeight(message)
      );
  }
}

/**
 * The messages of a conversation, virtualised: only the rows near the
 * viewport exist. The list is anchored to its end, like every chat: it opens
 * at the bottom (or at the unread divider, or where the reader comes back to), stays there while messages
 * arrive, keeps its place when older messages are added on top, and tells
 * the screen when more should be loaded in either direction.
 */
export function MessageList({
  ref,
  rows,
  hasOlder,
  hasNewer,
  focusId,
  focusNonce,
  left,
  onPlace,
  onNearStart,
  onNearEnd,
  onAtEndChange,
  onSeen,
  onNear,
  onOpenLocation,
  onSummarize,
  room = 0,
}: {
  ref?: Ref<MessageListHandle>;
  rows: Row[];
  hasOlder: boolean;
  hasNewer: boolean;
  /** The message to bring into view and mark; `focusNonce` changes with every request. */
  focusId?: string;
  focusNonce: number;
  /** Where the reader left it, when they come back to it. */
  left?: LeftAt;
  /** Told where they are, for that: nothing at the newest message. */
  onPlace(place: LeftAt | undefined): void;
  onNearStart(): void;
  onNearEnd(): void;
  onAtEndChange(atEnd: boolean): void;
  /** Told the newest stored message that has been on screen, as the reader moves through the conversation. */
  onSeen(message: chat.Message): void;
  /** Told the rows in view and next to it when the room of a message that disappeared is not among them. */
  onNear(keys: ReadonlySet<string>): void;
  onOpenLocation(location: chat.LocationShare): void;
  /** Asks for a summary of what is under "unread from here", where one is offered. */
  onSummarize?(): void;
  /** Kept free over the oldest message, so that it can be scrolled out from under what lies there. */
  room?: number;
}) {
  // The virtualizer is a mutable object whose answers change without its identity changing,
  // which the React Compiler cannot see: this component is rendered without memoization.
  "use no memo";
  const { t } = useTranslation("chat");
  const { dayLabel } = useChatTimes();
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  /** The reader is following the newest messages (see the effect below). */
  const pinned = useRef(false);
  /** The list is still taking its opening position (see where it opens). */
  const opening = useRef(false);
  const openingTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  /** Until when the list is still settling at its end after being sent there. */
  const settlingUntil = useRef(0);
  /** Until when scrolling is the reader's own doing (a wheel, a finger, a key just now). */
  const handUntil = useRef(0);
  // The room a card over the foot of the page has at the end counts as the end.
  const nearEndPx = END_THRESHOLD + usePageEnd();
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scroller.current,
    estimateSize: (index) => estimate(rows[index]),
    getItemKey: (index) => rows[index]?.key ?? index,
    overscan: 6,
    paddingStart: 8,
    scrollMargin: room,
    paddingEnd: 14,
    anchorTo: "end",
    followOnAppend: true,
    scrollEndThreshold: nearEndPx,
  });
  useLinesStay(scroller, room);
  const items = virtualizer.getVirtualItems();

  // Always at once: an animated scroll aims at where the end was when it set off, and stops short
  // once the rows it passes turn out taller than estimated.
  const toEnd = () => {
    pinned.current = true;
    settlingUntil.current = performance.now() + 1500;
    // Asked for by the reader: whatever scrolling they did just before no longer counts against it.
    handUntil.current = 0;
    virtualizer.scrollToEnd();
  };
  useImperativeHandle(ref, () => ({
    scrollToEnd: () => {
      // The reader has left where the list opened: it is not taken back there.
      opening.current = false;
      toEnd();
    },
  }));

  // Where the list opens: where it was left, else at the message asked for, else at "unread from here", else at the newest message.
  const opened = useRef(false);
  const latest = useRef(rows);
  latest.current = rows;
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    if (opened.current || rows.length === 0) return;
    opened.current = true;
    // Which of them, decided once; where that row is, looked up each time: older messages
    // load above it while the list settles, and the row is then further down the list.
    const holds = (id: string | undefined) =>
      rows.some((row) => row.type === "message" && row.message.id === id);
    const target = holds(left?.messageId)
      ? "left"
      : holds(focusId)
        ? "focus"
        : rows.some((row) => row.type === "unread")
          ? "unread"
          : "end";
    const place = () => {
      const now = latest.current;
      const id = target === "left" ? left?.messageId : focusId;
      const index =
        target === "end"
          ? -1
          : target === "unread"
            ? now.findIndex((row) => row.type === "unread")
            : now.findIndex((row) => row.type === "message" && row.message.id === id);
      if (target === "end") toEnd();
      else if (index < 0) return;
      else if (target === "left")
        virtualizer.scrollToOffset(
          (virtualizer.measurementsCache[index]?.start ?? 0) - (left?.below ?? 0),
        );
      else virtualizer.scrollToIndex(index, { align: target === "focus" ? "center" : "start" });
    };
    place();
    // Rows are measured over the next frames, which moves everything: the opening position is taken
    // again as they settle, unless the reader has started scrolling meanwhile.
    opening.current = true;
    openingTimers.current = [
      ...[60, 180, 400, 800].map((delay) => setTimeout(() => opening.current && place(), delay)),
      setTimeout(() => setReady(true), 220),
      setTimeout(() => {
        opening.current = false;
      }, 900),
    ];
  });

  // Leaving ends the opening. (Development mounts everything twice: the second mount opens afresh.)
  useEffect(
    () => () => {
      openingTimers.current.forEach(clearTimeout);
      opening.current = false;
      opened.current = false;
    },
    [],
  );

  // A later request to show a message (a reply's original, a search hit, a pin).
  const shownNonce = useRef(focusNonce);
  useEffect(() => {
    if (shownNonce.current === focusNonce || !focusId) return;
    const index = rows.findIndex((row) => row.type === "message" && row.message.id === focusId);
    if (index < 0) return;
    shownNonce.current = focusNonce;
    opening.current = false;
    pinned.current = false;
    settlingUntil.current = 0;
    virtualizer.scrollToIndex(index, { align: "center" });
  });

  // More is loaded a few rows before the reader runs out of them.
  const firstIndex = items[0]?.index ?? 0;
  const lastIndex = items.at(-1)?.index ?? 0;
  const nearStart = opened.current && hasOlder && firstIndex <= 4;
  const nearEnd = opened.current && hasNewer && lastIndex >= rows.length - 5;
  useEffect(() => {
    if (nearStart) onNearStart();
  });
  useEffect(() => {
    if (nearEnd) onNearEnd();
  });

  // Pinned to the end: the reader is following the conversation, so whatever changes the layout
  // (rows being measured, a picture arriving, the composer growing, the keyboard opening) must leave
  // the newest message in view. Where the list is scrolled to decides whether it is pinned; while it
  // is still finding its end after opening, only the reader's own hand can take it away from there.
  useEffect(() => {
    const element = scroller.current;
    const sizer = content.current;
    if (!element || !sizer) return;
    const touched = () => {
      handUntil.current = performance.now() + 2500;
      settlingUntil.current = 0;
      opening.current = false;
    };
    const moved = () => {
      const atEnd = virtualizer.isAtEnd();
      const now = performance.now();
      if (!atEnd && pinned.current && now < settlingUntil.current && now >= handUntil.current) {
        requestAnimationFrame(() => pinned.current && virtualizer.scrollToEnd());
        return;
      }
      pinned.current = atEnd;
    };
    const resized = () => {
      if (pinned.current) virtualizer.scrollToEnd();
    };
    const gestures = ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"] as const;
    for (const type of gestures) element.addEventListener(type, touched, { passive: true });
    const unwatch = watchList(element, sizer, { moved, resized });
    return () => {
      for (const type of gestures) element.removeEventListener(type, touched);
      unwatch();
    };
  }, [virtualizer]);

  // The newest message on screen right now: its row has come into the viewport by at least a line or two.
  // Nothing counts before the list has taken its opening position.
  const viewTop = virtualizer.scrollOffset ?? 0;
  const viewBottom = viewTop + (virtualizer.scrollRect?.height ?? 0);
  let onScreen: chat.Message | undefined;
  if (ready) {
    for (const item of items) {
      const row = rows[item.index];
      if (row?.type !== "message" || row.pending) continue;
      if (
        item.end > viewTop &&
        item.start + Math.min(item.size, 48) <= viewBottom &&
        (!onScreen || row.message.seq > onScreen.seq)
      )
        onScreen = row.message;
    }
  }
  const seenId = useRef("");
  useEffect(() => {
    if (!onScreen || onScreen.id === seenId.current) return;
    seenId.current = onScreen.id;
    onSeen(onScreen);
  });

  const atEnd = !hasNewer && (rows.length === 0 || virtualizer.isAtEnd());

  // Where the reader is: the topmost message in view, once the list has taken its opening position.
  const top = items.find((item) => item.end > viewTop && rows[item.index]?.type === "message");
  const topRow = top && rows[top.index];
  useEffect(() => {
    if (!ready) return;
    onPlace(
      !atEnd && top && topRow?.type === "message"
        ? { messageId: topRow.message.id, below: top.start - viewTop }
        : undefined,
    );
  });

  // The room of a message that disappeared closes once it is out of view, and not while the list moves.
  const near = new Set(items.map((item) => String(item.key)));
  const roomLeft =
    ready &&
    !virtualizer.isScrolling &&
    rows.some((row) => row.type === "gone" && !near.has(row.key));
  useEffect(() => {
    if (roomLeft) onNear(near);
  });

  const reported = useRef<boolean | null>(null);
  useEffect(() => {
    if (reported.current === atEnd) return;
    reported.current = atEnd;
    onAtEndChange(atEnd);
  });

  return (
    <Scroller
      name="messages"
      ref={scroller}
      className="overscroll-contain"
      style={{ paddingTop: room }}
      data-testid="message-list"
      data-at-end={atEnd}
      data-ready={ready || undefined}
    >
      {hasOlder && firstIndex === 0 && (
        <div className="absolute inset-x-0 z-10 grid place-items-center" style={{ top: 8 + room }}>
          <Spinner className="size-5 text-ink-faint" />
        </div>
      )}
      <div ref={content} className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
        {items.map((item) => {
          const row = rows[item.index];
          if (!row) return null;
          return (
            <div
              key={item.key}
              data-index={item.index}
              ref={virtualizer.measureElement}
              className="absolute top-0 left-0 w-full"
              style={{ transform: `translateY(${item.start - room}px)` }}
            >
              {row.type === "day" ? (
                <p className="py-2 text-center">
                  <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-bold text-ink-soft">
                    {dayLabel(row.at)}
                  </span>
                </p>
              ) : row.type === "unread" ? (
                <p
                  className="relative flex h-10 items-center gap-3 px-4 text-xs font-black text-pink"
                  data-testid="unread-divider"
                >
                  <span className="h-0.5 flex-1 rounded-full bg-pink/40" />
                  {t("message.unreadFrom")}
                  <span className="h-0.5 flex-1 rounded-full bg-pink/40" />
                  {onSummarize && <SummaryButton onClick={onSummarize} />}
                </p>
              ) : row.type === "gone" ? (
                // As tall as the message was: the size this row was last measured at.
                <div
                  aria-hidden
                  data-testid="gone-message"
                  className="grid place-items-center text-ink-faint opacity-50"
                  style={{ height: item.size }}
                >
                  <Timer className="size-4" />
                </div>
              ) : (
                <MessageItem
                  row={row}
                  highlighted={row.message.id === focusId}
                  onOpenLocation={onOpenLocation}
                />
              )}
            </div>
          );
        })}
      </div>
    </Scroller>
  );
}
