import { QueryClient } from "@tanstack/query-core";
import { expect, it, vi } from "vitest";
import type { TopicConnection, TopicFrame } from "../query";
import { emojiKeys } from "./keys";
import { hearEmoji } from "./live";

it("keeps the catalogue current, and reads the person's own emoji again on news of them", () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(emojiKeys.submissions, []);
  queryClient.setQueryData(emojiKeys.popular, []);
  let push: (frame: TopicFrame) => void = () => {};
  let subscribed: (() => void) | undefined;
  const connection: TopicConnection = {
    onFrame(listener) {
      push = listener;
      return () => {};
    },
    subscribe(_topic, options) {
      subscribed = options.onSubscribed;
      return { release() {} };
    },
    start() {},
  };
  const copy = { sync: vi.fn(async () => {}), syncAfterNow: vi.fn(async () => {}) };
  hearEmoji(connection, queryClient, copy);
  expect(copy.sync).toHaveBeenCalledTimes(1);
  subscribed?.();
  expect(copy.syncAfterNow).toHaveBeenCalledTimes(1);

  const event = (of: string, value: object) =>
    push({ topic: "", body: { case: "emoji", value: { event: { case: of, value } } } });
  const stale = (key: readonly unknown[]) => queryClient.getQueryState(key)?.isInvalidated;
  event("submissionUpdated", {});
  expect(stale(emojiKeys.submissions)).toBe(true);
  expect(stale(emojiKeys.popular)).toBe(false);
  event("catalogChanged", { version: 7n });
  expect(copy.sync).toHaveBeenLastCalledWith(7n);
  expect(stale(emojiKeys.popular)).toBe(true);
});
