import { create, fromBinary, toBinary } from "@bufbuild/protobuf";
import type { Page, Route } from "@playwright/test";
import { media } from "@tokuly/api";

const { PROCESSING, READY } = media.AssetStatus;
const { WAITING, WITHHELD, CHOSEN_PEOPLE_ONLY } = media.AssetCheck;

/** What the server says about an upload of the page's own account. */
export const CHECK = {
  /** Its files are made and it waits for its screening. */
  waiting: { status: PROCESSING, progress: 99, check: WAITING },
  /** Withheld before it was let out. */
  withheld: { status: PROCESSING, progress: 99, check: WITHHELD },
  /** Withheld after it was shown: it is ready, and answers nobody. */
  withheldPicture: { status: READY, progress: 100, check: WITHHELD },
  /** Ready, and only for people its owner chooses. */
  chosenOnly: { status: READY, progress: 100, check: CHOSEN_PEOPLE_ONLY },
  shown: { status: READY, progress: 100 },
} as const;

/**
 * Has the media service answer the page with what `state` says about each upload it asks for, so
 * that a spec needs neither the models nor a picture they would withhold. While a picture is
 * withheld its files answer nobody.
 *
 * A spec that uses it runs without the service worker (`test.use({ serviceWorkers: "block" })`):
 * once the first worker takes over an open page, Playwright now and then no longer sees that page's
 * requests, and the real server answers instead of this (#2366).
 */
export async function answerChecks(
  page: Page,
  assetId: () => string | undefined,
  state: () => (typeof CHECK)[keyof typeof CHECK],
): Promise<void> {
  /** The request's own message, without the envelope a stream puts around it. */
  const asked = (route: Route, stream: boolean): string => {
    const url = new URL(route.request().url());
    const sent =
      route.request().postDataBuffer() ??
      Buffer.from(url.searchParams.get("message") ?? "", "base64url");
    return fromBinary(media.GetAssetRequestSchema, stream ? sent.subarray(5) : sent).assetId;
  };
  const asset = (route: Route, stream = false) => ({ id: asked(route, stream), ...state() });
  await page.route("**/tokuly.media.v1.MediaService/GetAsset*", (route) =>
    route.fulfill({
      contentType: "application/proto",
      body: Buffer.from(
        toBinary(
          media.GetAssetResponseSchema,
          create(media.GetAssetResponseSchema, { asset: asset(route) }),
        ),
      ),
    }),
  );
  await page.route("**/tokuly.media.v1.MediaService/WatchAsset", (route) => {
    const envelope = (flags: number, data: Uint8Array) => {
      const head = Buffer.alloc(5);
      head.writeUInt8(flags, 0);
      head.writeUInt32BE(data.length, 1);
      return Buffer.concat([head, data]);
    };
    const update = create(media.WatchAssetResponseSchema, { asset: asset(route, true) });
    // The stream ends after one word, as a connection that is cut does: the page asks again.
    return route.fulfill({
      contentType: "application/connect+proto",
      body: Buffer.concat([
        envelope(0, toBinary(media.WatchAssetResponseSchema, update)),
        envelope(2, Buffer.from("{}")),
      ]),
    });
  });
  await page.route(
    (url) => Boolean(assetId()) && url.pathname.includes(assetId()!),
    (route) => {
      const { check } = create(media.AssetSchema, state());
      return check === WAITING || check === WITHHELD
        ? route.fulfill({ status: 404 })
        : route.fallback();
    },
  );
}
