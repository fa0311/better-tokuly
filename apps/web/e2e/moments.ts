import type { APIRequestContext } from "@playwright/test";
import { discPicture, type Rgb, uploadPicture } from "./pictures";
import { type Account, expect, rpc } from "./support";
import { makeTestVideo, uploadVideoFile } from "./videos";

// Moments for the tests: moments and vlogs posted through the API.

const MOMENTS = "tokuly.moments.v1.MomentService";

/** Posts `as`'s moment of the day through the API (two pictures of `color`); returns its ID. */
export async function postMoment(
  request: APIRequestContext,
  as: Account,
  {
    color = [240, 120, 40],
    caption = "",
    onMap = false,
  }: { color?: Rgb; caption?: string; onMap?: boolean } = {},
): Promise<string> {
  const [back, front] = await Promise.all([
    uploadPicture(request, as, discPicture("back.png", color, 256), "ASSET_PURPOSE_MOMENT"),
    uploadPicture(
      request,
      as,
      discPicture("front.png", [color[2], color[1], color[0]], 256),
      "ASSET_PURPOSE_MOMENT",
    ),
  ]);
  const { moment } = await rpc<{ moment: { id: string } }>(
    request,
    `${MOMENTS}/PostMoment`,
    { backAssetId: back, frontAssetId: front, caption, onMap },
    as,
  );
  return moment.id;
}

/** Posts a vlog `as` that account through the API (under two seconds of a test picture); returns its ID. */
export async function postVlog(
  request: APIRequestContext,
  as: Account,
  {
    caption = "",
    onMap = false,
    group = "",
    rate,
  }: {
    caption?: string;
    onMap?: boolean /** A group chat of theirs. */;
    group?: string /** Pictures a second. */;
    rate?: number;
  } = {},
): Promise<string> {
  const file = makeTestVideo("vlog", { width: 360, height: 640, seconds: 1.5, rate });
  const assetId = await uploadVideoFile(request, as, file, "ASSET_PURPOSE_VLOG");
  // A vlog is posted from a processed video.
  await expect(async () => {
    const { asset } = await rpc<{ asset: { status: string } }>(
      request,
      "tokuly.media.v1.MediaService/GetAsset",
      { assetId },
      as,
    );
    expect(asset.status).toBe("ASSET_STATUS_READY");
  }).toPass({ timeout: 90_000, intervals: [1_500] });
  const { vlog } = await rpc<{ vlog: { id: string } }>(
    request,
    "tokuly.moments.v1.VlogService/PostVlog",
    {
      assetId,
      caption,
      onMap,
      ...(group
        ? { audience: "VLOG_AUDIENCE_GROUP", conversationId: group }
        : { audience: "VLOG_AUDIENCE_FRIENDS" }),
    },
    as,
  );
  return vlog.id;
}
