import type { Row } from "@tokuly/core/chat";
import { type RefObject, useState } from "react";
import type { FlashListRef } from "#/components/list";

/** Opened at a message, the list shows what was said just before it too. */
const ROOM_BEFORE = 160;

interface OpensAt {
  row: string;
  messageId?: string;
  /** The rows the list opens on. */
  rows: Row[];
}

/**
 * Where the list of a conversation opens, decided once its first messages are there (`ready`): at the
 * message asked for, else at "unread from here", else at the newest message.
 *
 * The newest message is where the list starts (`rows` has it first). A row further up is found by
 * walking there, which measures the rows on the way, while the list is covered (`placed`). It walks over
 * the rows it opened on: what arrives or is paged in meanwhile would push the row away from the
 * place being walked to, so it joins once the list stands, and from then on the list keeps what is on
 * screen in place. The list pages only from then on too.
 *
 * FlashList's `initialScrollIndex` is no way there: it puts a row at the end the list starts from, here the
 * bottom, and goes on correcting that after the list has loaded.
 */
export function useOpening(
  list: RefObject<FlashListRef<Row> | null>,
  { rows, ready, asked }: { rows: Row[]; ready: boolean; asked: string | undefined },
) {
  const [at, setAt] = useState<OpensAt | null>();
  const [placed, setPlaced] = useState(false);
  const [atEnd, setAtEnd] = useState(true);
  if (at === undefined && ready) {
    const message = asked && rows.find((row) => row.type === "message" && row.message.id === asked);
    const unread = rows.find((row) => row.type === "unread");
    const opensAt = message
      ? { row: message.key, messageId: asked, rows }
      : unread
        ? { row: unread.key, rows }
        : null;
    setAt(opensAt);
    // Further up it is not at the end, and what arrives does not take it there.
    setAtEnd(opensAt === null);
  }

  /** The list has drawn its first screen: brings it to where it opens. */
  const place = async () => {
    const index = at ? at.rows.findIndex((row) => row.key === at.row) : -1;
    const row = list.current?.getLayout(index);
    if (at && list.current && row) {
      const room = at.messageId ? ROOM_BEFORE : 0;
      // Before the oldest message there is nothing to have room for.
      const oldest = list.current.getChildContainerDimensions().height;
      const top = list.current.getFirstItemOffset() + Math.min(row.y + row.height + room, oldest);
      if (top > list.current.getWindowSize().height)
        await list.current.scrollToIndex({
          index,
          animated: false,
          viewPosition: 1,
          viewOffset: room,
        });
      // On the first screen already: it stays at the newest message, and nothing scrolls to tell so.
      else setAtEnd(true);
    }
    setPlaced(true);
  };

  return {
    /** Whether it is known where the list opens: it is drawn from then on. */
    decided: at !== undefined,
    /** The message it opens at, when one was asked for. */
    messageId: at?.messageId,
    placed,
    place,
    atEnd,
    setAtEnd,
    rows: at && !placed ? at.rows : rows,
  };
}
