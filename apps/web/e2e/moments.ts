import type { APIRequestContext, Browser } from "@playwright/test";
import { sql } from "./database";
import { discPicture, type Rgb, uploadPicture } from "./pictures";
import { type Account, expect, rpc } from "./support";
import { makeTestVideo, uploadVideoFile } from "./videos";

// Moments for the tests: a prompt that reached some accounts just now, and moments and vlogs posted through the API.

const MOMENTS = "tokuly.moments.v1.MomentService";

/**
 * The prompt of a day reaches `accounts`, `secondsAgo` ago. The prompt time is a secret drawn at
 * random, so the tests do not wait for it: each gets a region of its own (nobody else is in it,
 * and the planner never draws it) with a day already told, on today's date in Tokyo, where the
 * test accounts live. The window is the server's, from that moment. Not the staff call
 * `SendPromptNow`: it wakes a real region once a day, before accounts made later exist.
 */
export function promptReached(accounts: Account[], secondsAgo = 0): void {
  const region = `e2e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const at = `now() - make_interval(secs => ${Number(secondsAgo)})`;
  const users = accounts.map((account) => `'${account.userId}'`).join(",");
  sql(`
    INSERT INTO moment_regions (region) VALUES ('${region}');
    WITH day AS (
      INSERT INTO moment_days (region, date, prompt_at, announced_at, told_at)
      VALUES ('${region}', (now() AT TIME ZONE 'Asia/Tokyo')::date, ${at}, ${at}, now())
      RETURNING id, date
    )
    INSERT INTO moment_people (user_id, day_id, date)
    SELECT person, day.id, day.date FROM day, unnest(ARRAY[${users}]::uuid[]) AS person
    ON CONFLICT (user_id) DO UPDATE SET day_id = excluded.day_id, date = excluded.date;
    UPDATE moment_regions SET current_day_id = (SELECT id FROM moment_days WHERE region = '${region}')
    WHERE region = '${region}';
  `);
}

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
  browser: Browser,
  as: Account,
  { caption = "", onMap = false }: { caption?: string; onMap?: boolean } = {},
): Promise<string> {
  const file = await makeTestVideo(browser, "vlog", { width: 360, height: 640, seconds: 1.5 });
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
    { assetId, caption, onMap, audience: "VLOG_AUDIENCE_FRIENDS" },
    as,
  );
  return vlog.id;
}
