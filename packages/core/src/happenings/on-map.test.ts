import { QueryClient } from "@tanstack/query-core";
import { create, feed, notes } from "@tokuly/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import { liveKeys } from "../live/keys";
import type { TopicFrame } from "../query";
import { spacesKeys } from "../spaces/keys";
import { HAPPENING_KEYS } from "./listing";
import { allAnswered, hearHappenings, pullHappenings } from "./on-map";
import { withOpened } from "./unseen";

function connection() {
  const listeners = new Set<(frame: TopicFrame) => void>();
  const foreground = new Set<() => void>();
  return {
    connectionStatus: "connecting",
    onFrame(listener: (frame: TopicFrame) => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    onForeground(listener: () => void) {
      foreground.add(listener);
      return () => void foreground.delete(listener);
    },
    start: vi.fn(),
    push: (body: TopicFrame["body"], topic = "") => {
      for (const listener of [...listeners]) listener({ topic, body });
    },
    comeBack: () => {
      for (const listener of [...foreground]) listener();
    },
    listening: () => listeners.size + foreground.size,
  };
}

/** A client that holds an answer for each key, and says which of them is to be read again. */
function held() {
  const queryClient = new QueryClient();
  const keys = [...HAPPENING_KEYS, liveKeys.friends, spacesKeys.together];
  for (const key of keys) queryClient.setQueryData(key, []);
  return {
    queryClient,
    again: (key: readonly unknown[]) => queryClient.getQueryState(key)?.isInvalidated ?? false,
  };
}

const opened = (things: string[]) => ({
  case: "feed",
  value: create(feed.FeedEventSchema, { event: { case: "opened", value: { things } } }),
});

describe("what is pushed to a map", () => {
  it("tells what the viewer opened on another device", () => {
    const said = vi.fn();
    const line = connection();
    const stop = hearHappenings(held().queryClient, line, { language: () => "ja", opened: said });
    expect(line.start).toHaveBeenCalled();
    line.push(opened(["a"]));
    expect(said).toHaveBeenCalledWith(["a"]);
    line.push(opened(["b"]), "video:1");
    expect(said).toHaveBeenCalledTimes(1);
    stop();
    expect(line.listening()).toBe(0);
  });

  it("reads the friends' streams again when somebody goes on air", () => {
    const { queryClient, again } = held();
    const line = connection();
    hearHappenings(queryClient, line, { language: () => "ja", opened: () => {} });
    const activity = { id: "x", kind: "live.started" };
    line.push({
      case: "feed",
      value: create(feed.FeedEventSchema, {
        event: { case: "happened", value: { ja: { activity }, en: { activity } } },
      }),
    });
    expect(again(liveKeys.friends)).toBe(true);
  });

  it("is read again when the app is back in front", () => {
    const { queryClient, again } = held();
    const line = connection();
    hearHappenings(queryClient, line, { language: () => "ja", opened: () => {} });
    line.push({
      case: "notes",
      value: create(notes.NotesEventSchema, { event: { case: "noteDeletedId", value: "n" } }),
    });
    expect(again(liveKeys.friends)).toBe(false);
    line.comeBack();
    expect(again(liveKeys.friends)).toBe(true);
    expect(again(HAPPENING_KEYS[0] ?? [])).toBe(true);
  });
});

describe("what nobody announces", () => {
  afterEach(() => vi.useRealTimers());

  it("is read again every minute, while somebody looks", () => {
    vi.useFakeTimers();
    const { queryClient, again } = held();
    let watched = false;
    const stop = pullHappenings(queryClient, () => watched);
    vi.advanceTimersByTime(60_000);
    expect(again(spacesKeys.together)).toBe(false);
    watched = true;
    vi.advanceTimersByTime(60_000);
    expect(again(spacesKeys.together)).toBe(true);
    stop();
    expect(vi.getTimerCount()).toBe(0);
  });
});

it("fills the layer once every feature has answered or failed", () => {
  const done = { isFetched: true };
  const read = { data: [], isLoadingError: false };
  expect(allAnswered([done, { isFetched: false }], read)).toBe(false);
  expect(allAnswered([done], { data: undefined, isLoadingError: false })).toBe(false);
  expect(allAnswered([done], { data: undefined, isLoadingError: true })).toBe(true);
  expect(allAnswered([done], read)).toBe(true);
});

it("takes the mark off what was opened", () => {
  const marks = withOpened({ unseen: new Set(["a", "b"]), opened: new Set(["z"]) }, ["a"]);
  expect([...marks.unseen]).toEqual(["b"]);
  expect([...marks.opened]).toEqual(["z", "a"]);
});
