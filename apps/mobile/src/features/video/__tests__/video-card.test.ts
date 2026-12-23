import { create, video } from "@tokuly/api";
import { videoMeta } from "../video-card";

it("says whose video it is and how often it was watched", () => {
  const summary = create(video.VideoSummarySchema, {
    channel: { name: "さくらの放課後ちゃんねる" },
    viewCount: 12n,
  });
  expect(videoMeta(summary)).toBe("さくらの放課後ちゃんねる · 12回視聴");
});
