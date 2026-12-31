import { create } from "@bufbuild/protobuf";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { describe, expect, it, vi } from "vitest";
import { say } from "#/lib/say";
import { applyOwnLiveEvent } from "./frames";

vi.mock("#/lib/say", () => ({ say: vi.fn() }));

const elsewhere = { isOpen: () => false, open: () => {} };

describe("the person's own clip", () => {
  it("is said to be ready wherever they are, but not on its own page, which shows it", () => {
    const clip = create(live.ClipSchema, { id: "1", shortId: "a", status: live.ClipStatus.READY });
    const event = { case: "clipUpdated", value: clip } as const;
    const onItsPage = { ...elsewhere, isOpen: (shortId: string) => shortId === "a" };
    applyOwnLiveEvent(new QueryClient(), event, onItsPage);
    expect(say).not.toHaveBeenCalled();
    applyOwnLiveEvent(new QueryClient(), event, elsewhere);
    expect(say).toHaveBeenCalledOnce();
  });
});

describe("the person's own stream", () => {
  it("a list being read when it changes is read again, not joined", async () => {
    const queryClient = new QueryClient();
    const answers: ((streams: live.StreamSummary[]) => void)[] = [];
    const key = liveKeys.channelStreams("c1", live.StreamStatus.UNSPECIFIED);
    const list = new QueryObserver(queryClient, {
      queryKey: key,
      queryFn: () => new Promise<live.StreamSummary[]>((resolve) => answers.push(resolve)),
      retry: false,
    });
    const stop = list.subscribe(() => {});

    const onAir = create(live.StreamSummarySchema, { id: "s1", status: live.StreamStatus.LIVE });
    applyOwnLiveEvent(queryClient, { case: "streamUpdated", value: onAir }, elsewhere);
    // The first read was answered before the stream went on air.
    answers[0]?.([
      create(live.StreamSummarySchema, { id: "s1", status: live.StreamStatus.UPCOMING }),
    ]);
    expect(answers).toHaveLength(2);
    answers[1]?.([onAir]);
    await vi.waitFor(() =>
      expect(queryClient.getQueryData<live.StreamSummary[]>(key)?.[0]?.status).toBe(
        live.StreamStatus.LIVE,
      ),
    );
    stop();
  });
});
