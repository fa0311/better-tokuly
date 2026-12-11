import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  appleAppSiteAssociation,
  appStores,
  assetLinks,
  forgetPublishedVersions,
  newestPublished,
  publishedVersions,
} from "./app-links";

describe("assetlinks.json", () => {
  it("names the app and its signing keys", () => {
    expect(
      assetLinks({ TOKULY_ANDROID_CERT_SHA256: "ab:cd, EF:01 ,", TOKULY_ANDROID_PACKAGE: "x.y" }),
    ).toEqual([
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: "x.y",
          sha256_cert_fingerprints: ["AB:CD", "EF:01"],
        },
      },
    ]);
  });

  it("is the default app's package unless told otherwise, and nothing without a key", () => {
    expect(assetLinks({ TOKULY_ANDROID_CERT_SHA256: "AB" })?.[0]).toMatchObject({
      target: { package_name: "app.tokuly.mobile" },
    });
    expect(assetLinks({})).toBeNull();
    expect(assetLinks({ TOKULY_ANDROID_CERT_SHA256: " , " })).toBeNull();
  });
});

const NONE = { latest: null, prerelease: null, androidPrerelease: null, minimum: null };
const TAG = "https://github.com/fa0311/better-tokuly/releases/tag/v";

describe("appStores", () => {
  it("names only https store pages, by platform", () => {
    expect(
      appStores({
        TOKULY_ANDROID_STORE_URL:
          " https://play.google.com/store/apps/details?id=app.tokuly.mobile ",
        TOKULY_IOS_STORE_URL: "http://apps.apple.com/app/id1",
      }),
    ).toEqual({
      ...NONE,
      android: "https://play.google.com/store/apps/details?id=app.tokuly.mobile",
      ios: null,
    });
    expect(appStores({})).toEqual({ ...NONE, android: null, ios: null });
  });

  it("publishes GitHub's newest release and pre-release, each with its release page", () => {
    expect(appStores({}, { latest: "0.3.0", prerelease: "0.4.0-rc.1" })).toEqual({
      android: `${TAG}0.3.0`,
      ios: null,
      latest: "0.3.0",
      prerelease: "0.4.0-rc.1",
      androidPrerelease: `${TAG}0.4.0-rc.1`,
      minimum: null,
    });
    // No release yet: the web offers the newest pre-release's APK.
    expect(appStores({}, { latest: null, prerelease: "0.3.0-rc.8" })).toMatchObject({
      android: `${TAG}0.3.0-rc.8`,
      latest: null,
      prerelease: "0.3.0-rc.8",
    });
  });

  it("takes a version set by hand over GitHub's, and keeps the minimum a setting", () => {
    expect(
      appStores(
        { TOKULY_APP_LATEST_VERSION: " v0.3.0-rc.8 ", TOKULY_APP_MINIMUM_VERSION: "0.2" },
        { latest: "0.4.0", prerelease: "0.5.0-rc.1" },
      ),
    ).toEqual({ ...NONE, android: `${TAG}0.3.0-rc.8`, ios: null, latest: "0.3.0-rc.8" });
    expect(appStores({ TOKULY_APP_MINIMUM_VERSION: "v0.2.0" }).minimum).toBe("0.2.0");
  });
});

const release = (tag: string, prerelease: boolean, draft = false, apk = true) => ({
  tag_name: tag,
  prerelease,
  draft,
  assets: [{ name: "SHA256SUMS" }, ...(apk ? [{ name: `tokuly-${tag}-android.apk` }] : [])],
});

describe("newestPublished", () => {
  it("picks the newest release and pre-release with the app, never a draft", () => {
    expect(
      newestPublished([
        release("v0.5.0", false, true),
        release("v0.4.1", false, false, false),
        release("v0.4.0-rc.10", true),
        release("v0.4.0-rc.9", true),
        release("v0.3.0", false),
        release("v0.2.0", false),
        release("nightly", true),
      ]),
    ).toEqual({ latest: "0.3.0", prerelease: "0.4.0-rc.10" });
    expect(newestPublished([release("v0.3.0-rc.8", true)])).toEqual({
      latest: null,
      prerelease: "0.3.0-rc.8",
    });
    expect(newestPublished({ message: "rate limited" })).toEqual({
      latest: null,
      prerelease: null,
    });
  });
});

describe("publishedVersions", () => {
  beforeEach(() => forgetPublishedVersions());

  const answering = (body: unknown, status = 200) =>
    vi.fn(async () => new Response(JSON.stringify(body), { status }));

  it("asks GitHub once an hour, shared by every request", async () => {
    const look = answering([release("v0.3.0", false)]);
    let now = 0;
    const clock = () => now;
    const [first, second] = await Promise.all([
      publishedVersions(look as typeof fetch, clock),
      publishedVersions(look as typeof fetch, clock),
    ]);
    expect(first).toEqual({ latest: "0.3.0", prerelease: null });
    expect(second).toEqual(first);
    now = 59 * 60_000;
    await publishedVersions(look as typeof fetch, clock);
    expect(look).toHaveBeenCalledTimes(1);
    now = 61 * 60_000;
    await publishedVersions(look as typeof fetch, clock);
    expect(look).toHaveBeenCalledTimes(2);
  });

  it("publishes nothing when GitHub fails, and looks again sooner", async () => {
    let now = 0;
    const clock = () => now;
    const refused = answering({ message: "rate limited" }, 403);
    expect(await publishedVersions(refused as typeof fetch, clock)).toEqual({
      latest: null,
      prerelease: null,
    });
    const offline = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    now = 11 * 60_000;
    expect(await publishedVersions(offline as typeof fetch, clock)).toEqual({
      latest: null,
      prerelease: null,
    });
    expect(refused).toHaveBeenCalledTimes(1);
    expect(offline).toHaveBeenCalledTimes(1);
  });
});

describe("apple-app-site-association", () => {
  it("names the app and the pages it has screens for, each with everything under it", () => {
    const association = appleAppSiteAssociation({
      TOKULY_IOS_APP_ID: " ABCDE12345.app.tokuly.mobile , not-an-id",
    }) as { applinks: { details: { appIDs: string[]; components: { "/": string }[] }[] } };
    const [detail] = association.applinks.details;
    expect(detail?.appIDs).toEqual(["ABCDE12345.app.tokuly.mobile"]);
    const paths = detail?.components.map((component) => component["/"]);
    expect(paths).toContain("/chat");
    expect(paths).toContain("/chat/*");
    expect(paths).toContain("/invite/*");
    // Never a page the app has no screen for: signing in, the API.
    expect(paths?.some((path) => path.startsWith("/login") || path.startsWith("/api"))).toBe(false);
  });

  it("is nothing until an app ID is set", () => {
    expect(appleAppSiteAssociation({})).toBeNull();
    expect(appleAppSiteAssociation({ TOKULY_IOS_APP_ID: "app.tokuly.mobile" })).toBeNull();
  });
});
