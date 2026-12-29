import { QueryClient } from "@tanstack/query-core";
import { Code, ConnectError } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { videoKeys } from "./keys";
import { videoQueries } from "./queries";

const refusal = (code: Code, reason: string) =>
  new ConnectError(reason, code, { "x-tokuly-error": reason });

describe("a video that is being prepared", () => {
  const getVideo = vi.fn();
  const queryClient = new QueryClient();
  const ask = () =>
    queryClient.fetchQuery(videoQueries.prepared(() => ({ getVideo }) as never, "v1"));

  it("comes into the page that waits for it once it is there", async () => {
    getVideo.mockRejectedValueOnce(refusal(Code.FailedPrecondition, "VIDEO_PROCESSING"));
    expect(await ask()).toBe(false);
    expect(queryClient.getQueryData(videoKeys.video("v1"))).toBeUndefined();
    getVideo.mockResolvedValueOnce({ video: { title: "ready" } });
    expect(await ask()).toBe(true);
    expect(queryClient.getQueryData(videoKeys.video("v1"))).toEqual({ title: "ready" });
  });

  it("is waited for no longer when it is not to come, and still when nobody answered", async () => {
    getVideo.mockRejectedValueOnce(refusal(Code.NotFound, "VIDEO_NOT_FOUND"));
    expect(await ask()).toBe(true);
    getVideo.mockRejectedValueOnce(new ConnectError("away", Code.Unavailable));
    await expect(ask()).rejects.toThrow("away");
  });
});
