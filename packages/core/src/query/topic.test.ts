import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CardTopics, type TopicConnection } from "./topic";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function connected() {
  const followed: string[] = [];
  const listeners: Parameters<TopicConnection["subscribe"]>[1][] = [];
  const connection: TopicConnection = {
    onFrame: () => () => {},
    subscribe(topic, options) {
      followed.push(topic);
      listeners.push(options);
      return { release: () => void followed.splice(followed.indexOf(topic), 1) };
    },
    start: vi.fn(),
  };
  return { topics: new CardTopics(() => connection), followed, listeners };
}

it("follows a card's topic once it has stayed, not one that is flicked past", () => {
  const { topics, followed } = connected();
  topics.follow("note:1", () => {})();
  const leave = topics.follow("note:2", () => {});
  expect(followed).toEqual([]);
  vi.advanceTimersByTime(1_000);
  expect(followed).toEqual(["note:2"]);
  leave();
  expect(followed).toEqual([]);
});

it("reads again when it takes effect and when it is refused", () => {
  const { topics, listeners } = connected();
  const readAgain = vi.fn();
  topics.follow("note:1", readAgain);
  vi.advanceTimersByTime(1_000);
  listeners[0]?.onSubscribed?.();
  listeners[0]?.onRevoked?.("PERMISSION_DENIED");
  expect(readAgain).toHaveBeenCalledTimes(2);
});

it("stops short of what a connection may follow, and has room again when a card leaves", () => {
  const { topics, followed } = connected();
  const leave = Array.from({ length: 50 }, (_, index) => topics.follow(`note:${index}`, () => {}));
  // A second card of a topic that is followed takes no room.
  topics.follow("note:0", () => {});
  vi.advanceTimersByTime(1_000);
  expect(new Set(followed).size).toBe(44);
  expect(followed).toHaveLength(45);
  leave[0]?.();
  topics.follow("note:late", () => {});
  vi.advanceTimersByTime(1_000);
  expect(followed).not.toContain("note:late");
  leave[1]?.();
  topics.follow("note:later", () => {});
  vi.advanceTimersByTime(1_000);
  expect(followed).toContain("note:later");
});
