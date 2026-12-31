import { create, live } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { toast } from "#/components/toast";
import { testQueryClient } from "#/testing/query";
import { applyClipUpdated } from "../background";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/realtime", () => ({ realtime: jest.fn() }));
jest.mock("#/components/toast", () => ({
  toast: Object.assign(jest.fn(), { success: jest.fn(), error: jest.fn() }),
  staysFor: (ms: number) => ms,
}));

const clip = (status: live.ClipStatus) =>
  create(live.ClipSchema, { id: "clip-1", shortId: "abc", title: "神プレイ", status });

describe("a clip the viewer cut", () => {
  it("is on its page at once when it is ready, and a toast elsewhere leads to it", () => {
    const queryClient = testQueryClient();
    queryClient.setQueryData(liveKeys.clip("abc"), clip(live.ClipStatus.PROCESSING));
    applyClipUpdated(queryClient, clip(live.ClipStatus.READY), "/clip/abc");
    // Its own page shows it by itself.
    expect(toast.success).not.toHaveBeenCalled();
    applyClipUpdated(queryClient, clip(live.ClipStatus.READY), "/live");
    expect(queryClient.getQueryData<live.Clip>(liveKeys.clip("abc"))?.status).toBe(
      live.ClipStatus.READY,
    );
    expect(queryClient.getQueryData<live.Clip>(liveKeys.clip("clip-1"))?.status).toBe(
      live.ClipStatus.READY,
    );
    expect(toast.success).toHaveBeenCalledWith(
      "クリップ「神プレイ」ができたよ！",
      expect.objectContaining({ action: expect.objectContaining({ label: "見る" }) }),
    );
  });

  it("says so when it could not be made", () => {
    applyClipUpdated(testQueryClient(), clip(live.ClipStatus.FAILED), "/live");
    expect(toast.error).toHaveBeenCalledWith("クリップ「神プレイ」を作れなかったよ", {});
  });
});
