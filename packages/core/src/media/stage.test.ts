import { create, media } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { assetState, followedUpload, sentState, UPLOAD_START } from "./stage";

it("is worked on once every byte is up, and checked when the server says so", () => {
  expect(sentState(0.4)).toEqual({ stage: "uploading", progress: 0.4 });
  expect(sentState(1)).toEqual({ stage: "processing", progress: 1 });
  const { WAITING, UNSPECIFIED } = media.AssetCheck;
  const asset = (check: media.AssetCheck) => create(media.AssetSchema, { check });
  expect(assetState(asset(UNSPECIFIED)).stage).toBe("processing");
  expect(assetState(asset(WAITING)).stage).toBe("checking");
});

it("starts anew with each upload and follows its bytes", () => {
  const show = vi.fn();
  followedUpload(show).options.onProgress(0.5);
  expect(show.mock.calls).toEqual([[UPLOAD_START], [{ stage: "uploading", progress: 0.5 }]]);
});
