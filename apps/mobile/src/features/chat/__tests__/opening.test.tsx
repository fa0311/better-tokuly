import { create } from "@bufbuild/protobuf";
import { act, renderHook } from "@testing-library/react-native";
import { chat } from "@tokuly/api";
import type { Row } from "@tokuly/core/chat";
import type { FlashListRef } from "#/components/list";
import { useOpening } from "../opening";

const TALL = 100;
const WINDOW = 600;

const message = (seq: number): Row =>
  ({
    type: "message",
    key: `m${seq}`,
    message: create(chat.MessageSchema, { id: `m${seq}`, seq: BigInt(seq) }),
  }) as Row;
const unread = { type: "unread", key: "unread" } as Row;

/** The rows as the list has them, the newest first; "unread from here" is before message `from`. */
const rowsOf = (newest: number, from?: number) =>
  Array.from({ length: newest }, (_, i) => newest - i).flatMap((seq) =>
    seq === from ? [message(seq), unread] : [message(seq)],
  );

/** A list whose rows are all `TALL`; a walk ends when `arrive` is called. */
function fakeList(held = 30) {
  const walks: { index: number; viewOffset?: number }[] = [];
  let arrive = () => {};
  const current = {
    getLayout: (index: number) =>
      index < 0 ? undefined : { x: 0, y: index * TALL, width: 300, height: TALL },
    // Messages that do not fill the screen stand at its top, the end of the list.
    getFirstItemOffset: () => Math.max(0, WINDOW - held * TALL),
    getChildContainerDimensions: () => ({ width: 300, height: held * TALL }),
    getWindowSize: () => ({ width: 300, height: WINDOW }),
    scrollToIndex: (to: { index: number; viewOffset?: number }) => {
      walks.push(to);
      return new Promise<void>((resolve) => {
        arrive = resolve;
      });
    },
  } as unknown as FlashListRef<Row>;
  return { ref: { current }, walks, arrive: () => arrive() };
}

type Given = { rows: Row[]; ready: boolean; asked?: string };
const open = (list: ReturnType<typeof fakeList>, given: Given) =>
  renderHook(({ rows, ready, asked }: Given) => useOpening(list.ref, { rows, ready, asked }), {
    initialProps: given,
  });

describe("where a conversation opens", () => {
  it("walks to the first unread message over rows that hold still, and takes in the rest after", async () => {
    const list = fakeList();
    const opened = rowsOf(20, 10);
    const { result, rerender } = await open(list, { rows: opened, ready: true });
    let placing: Promise<void> = Promise.resolve();
    await act(async () => {
      placing = result.current.place();
    });
    expect(opened[list.walks[0]?.index ?? -1]?.type).toBe("unread");

    // Eight more came in while the list walks there.
    const more = rowsOf(28, 10);
    await rerender({ rows: more, ready: true });
    expect(result.current.rows).toBe(opened);
    expect(result.current.placed).toBe(false);

    await act(async () => {
      list.arrive();
      await placing;
    });
    expect(result.current.placed).toBe(true);
    expect(result.current.rows).toBe(more);
    expect(result.current.atEnd).toBe(false);
  });

  it("stays at the newest message, which counts as read, when what is unread is on the first screen", async () => {
    const list = fakeList();
    const { result } = await open(list, { rows: rowsOf(20, 18), ready: true });
    expect(result.current.atEnd).toBe(false);
    await act(async () => result.current.place());
    expect(list.walks).toEqual([]);
    expect(result.current.placed).toBe(true);
    expect(result.current.atEnd).toBe(true);
  });

  it("opens at the message asked for, with room for what was said before it", async () => {
    const list = fakeList();
    const rows = rowsOf(30, 25);
    const { result } = await open(list, { rows, ready: true, asked: "m5" });
    await act(async () => void result.current.place());
    expect(result.current.messageId).toBe("m5");
    expect(rows[list.walks[0]?.index ?? -1]?.key).toBe("m5");
    expect(list.walks[0]?.viewOffset).toBeGreaterThan(0);
  });

  it("walks nowhere in a talk that does not fill the screen, whatever it was asked for", async () => {
    const list = fakeList(3);
    const { result } = await open(list, { rows: rowsOf(3), ready: true, asked: "m1" });
    await act(async () => result.current.place());
    expect(list.walks).toEqual([]);
    expect(result.current.atEnd).toBe(true);
  });

  it("opens at the newest message with nothing unread, and shows what arrives at once", async () => {
    const list = fakeList();
    const { result, rerender } = await open(list, { rows: [], ready: false });
    expect(result.current.decided).toBe(false);
    await rerender({ rows: rowsOf(20), ready: true });
    expect(result.current.decided).toBe(true);
    const more = rowsOf(21);
    await rerender({ rows: more, ready: true });
    expect(result.current.rows).toBe(more);
    await act(async () => result.current.place());
    expect(list.walks).toEqual([]);
    expect(result.current.atEnd).toBe(true);
  });
});
