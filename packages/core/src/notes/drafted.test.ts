import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { draftKey } from "../drafts";
import { CardTopics, type TopicFrame } from "../query";
import { followDraftedNotes } from "./drafted";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function setUp(first: string[]) {
  let keys = first;
  let changed = () => {};
  const frames = new Set<(frame: TopicFrame) => void>();
  /** Topic → what says that it took effect. */
  const subscribed = new Map<string, (() => void) | undefined>();
  const connection = {
    onFrame: (listener: (frame: TopicFrame) => void) => {
      frames.add(listener);
      return () => void frames.delete(listener);
    },
    subscribe: (topic: string, { onSubscribed }: { onSubscribed?(): void }) => {
      subscribed.set(topic, onSubscribed);
      return { release: () => void subscribed.delete(topic) };
    },
    start: () => {},
  };
  const readAgain = vi.fn();
  const stop = followDraftedNotes({
    connection,
    topics: new CardTopics(() => connection),
    topicOf: (id) => `note:${id}`,
    keys: () => keys,
    onChange: (listener) => {
      changed = listener;
      return () => {
        changed = () => {};
      };
    },
    readAgain,
  });
  vi.runAllTimers();
  return {
    stop,
    readAgain,
    subscribed,
    welcome: () => {
      for (const listener of frames) listener({ topic: "", body: { case: "welcome" } });
    },
    type: (next: string[]) => {
      keys = next;
      changed();
      vi.runAllTimers();
    },
  };
}

const reply = (id: string) => draftKey.note({ replyTo: { id } });

it("follows a note for as long as words are kept over it", () => {
  const { subscribed, readAgain, type, stop } = setUp([draftKey.note({}), reply("a")]);
  expect([...subscribed.keys()]).toEqual(["note:a"]);
  subscribed.get("note:a")?.();
  expect(readAgain.mock.calls).toEqual([["a"]]);

  type([draftKey.note({ quote: { id: "b" } }), reply("a")]);
  expect([...subscribed.keys()]).toEqual(["note:a", "note:b"]);
  type([draftKey.note({ quote: { id: "b" } })]);
  expect([...subscribed.keys()]).toEqual(["note:b"]);
  stop();
  expect(subscribed.size).toBe(0);
});

it("reads those beyond the followed ones again when the connection opens", () => {
  const ids = Array.from({ length: 12 }, (_, index) => `n${index}`);
  const { subscribed, readAgain, welcome, stop } = setUp(ids.map(reply));
  expect(subscribed.size).toBe(10);
  welcome();
  expect(readAgain.mock.calls).toEqual([["n10"], ["n11"]]);
  stop();
  welcome();
  expect(readAgain).toHaveBeenCalledTimes(2);
});
