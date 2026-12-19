import { QueryClient } from "@tanstack/query-core";
import { create, video } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { videoKeys } from "./keys";
import { followReplacedFile, positionAfterReplacement, videoTopic } from "./replaced";

type Listener = (frame: { topic: string; body: { case?: string; value?: unknown } }) => void;

function connection() {
  const listeners: Listener[] = [];
  return {
    listeners,
    subscribed: [] as string[],
    onFrame(listener: Listener) {
      listeners.push(listener);
      return () => listeners.splice(listeners.indexOf(listener), 1);
    },
    subscribe(topic: string) {
      this.subscribed.push(topic);
      return { release: () => this.subscribed.splice(this.subscribed.indexOf(topic), 1) };
    },
    start() {},
    send(topic: string, event: video.VideoEvent["event"]) {
      const value = create(video.VideoEventSchema, { event });
      for (const listener of [...listeners]) listener({ topic, body: { case: "video", value } });
    },
  };
}

describe("an open video whose file is replaced", () => {
  it("reads the video again when its own topic says so, and only then", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(videoKeys.video("abc"), { title: "old" });
    const conn = connection();
    const onReplaced = vi.fn();
    const stop = followReplacedFile(queryClient, conn, "uuid-1", "abc", onReplaced);
    expect(conn.subscribed).toEqual([videoTopic("uuid-1")]);

    const replaced = {
      case: "videoReplaced" as const,
      value: create(video.VideoReplacedSchema, { videoId: "uuid-1" }),
    };
    conn.send(videoTopic("uuid-2"), replaced);
    expect(onReplaced).not.toHaveBeenCalled();
    expect(queryClient.getQueryState(videoKeys.video("abc"))?.isInvalidated).toBe(false);

    conn.send(videoTopic("uuid-1"), replaced);
    expect(onReplaced).toHaveBeenCalledOnce();
    expect(queryClient.getQueryState(videoKeys.video("abc"))?.isInvalidated).toBe(true);

    stop();
    expect(conn.subscribed).toEqual([]);
    expect(conn.listeners).toHaveLength(0);
  });

  it("goes on where the player was, unless the new file ends before", () => {
    expect(positionAfterReplacement(42, 600)).toBe(42);
    expect(positionAfterReplacement(42, 30)).toBe(0);
    expect(positionAfterReplacement(0, 600)).toBe(0);
  });
});
