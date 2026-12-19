import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  appleAppSiteAssociation,
  appStores,
  assetLinks,
  checksumOf,
  forgetReleases,
  lookUpReleases,
  newestPublished,
} from "./app-links";

describe("assetlinks.json", () => {
  it("names the app and its signing keys", () => {
    expect(
      assetLinks({ TOKULY_ANDROID_CERT_SHA256: "ab:cd, EF:01 ,", TOKULY_ANDROID_PACKAGE: "x.y" }),
    ).toEqual([
      {
        relation: [
          "delegate_permission/common.handle_all_urls",
          "delegate_permission/common.get_login_creds",
        ],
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

const NONE = {
  latest: null,
  prerelease: null,
  androidPrerelease: null,
  minimum: null,
  releases: { stable: null, prerelease: null },
};
const TAG = "https://github.com/fa0311/better-tokuly/releases/tag/v";
const DOWNLOAD = "https://github.com/fa0311/better-tokuly/releases/download/v";
const found = (latest: string | null, prerelease: string | null) => ({
  published: { latest, prerelease },
  releases: { stable: null, prerelease: null },
});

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
    expect(appStores({}, found("0.3.0", "0.4.0-rc.1"))).toEqual({
      ...NONE,
      android: `${TAG}0.3.0`,
      ios: null,
      latest: "0.3.0",
      prerelease: "0.4.0-rc.1",
      androidPrerelease: `${TAG}0.4.0-rc.1`,
    });
    // No release yet: the web offers the newest pre-release's APK.
    expect(appStores({}, found(null, "0.3.0-rc.8"))).toMatchObject({
      android: `${TAG}0.3.0-rc.8`,
      latest: null,
      prerelease: "0.3.0-rc.8",
    });
  });

  it("takes a version set by hand over GitHub's, and keeps the minimum a setting", () => {
    expect(
      appStores(
        { TOKULY_APP_LATEST_VERSION: " v0.3.0-rc.8 ", TOKULY_APP_MINIMUM_VERSION: "0.2" },
        found("0.4.0", "0.5.0-rc.1"),
      ),
    ).toEqual({ ...NONE, android: `${TAG}0.3.0-rc.8`, ios: null, latest: "0.3.0-rc.8" });
    expect(appStores({ TOKULY_APP_MINIMUM_VERSION: "v0.2.0" }).minimum).toBe("0.2.0");
  });
});

/** A release as GitHub's API lists it. */
const release = (
  version: string,
  prerelease: boolean,
  {
    draft = false,
    apk = true,
    apkUrl = `${DOWNLOAD}${version}/tokuly-${version}-android.apk`,
  } = {},
) => ({
  tag_name: `v${version}`,
  prerelease,
  draft,
  published_at: draft ? null : "2026-12-11T16:49:46Z",
  assets: [
    { name: "SHA256SUMS", size: 900, browser_download_url: `${DOWNLOAD}${version}/SHA256SUMS` },
    ...(apk
      ? [{ name: `tokuly-${version}-android.apk`, size: 275244036, browser_download_url: apkUrl }]
      : []),
  ],
});

const SHA = "79b946441a78d979e2b1893a02cc4daa1cf85dd5e7d2311df8ac485eb51efc9d";
const sumsOf = (version: string) =>
  `${"0".repeat(64)}  ./THIRD-PARTY-NOTICES.html\n${SHA.toUpperCase()}  ./tokuly-${version}-android.apk\n`;

describe("newestPublished", () => {
  it("picks the newest release and pre-release with the app, never a draft", () => {
    expect(
      newestPublished([
        release("0.5.0", false, { draft: true }),
        release("0.4.1", false, { apk: false }),
        release("0.4.0-rc.10", true),
        release("0.4.0-rc.9", true),
        release("0.3.0", false),
        release("0.2.0", false),
        { ...release("0.9.0", true), tag_name: "nightly" },
      ]),
    ).toEqual({ latest: "0.3.0", prerelease: "0.4.0-rc.10" });
    expect(newestPublished([release("0.3.0-rc.8", true)])).toEqual({
      latest: null,
      prerelease: "0.3.0-rc.8",
    });
    expect(newestPublished({ message: "rate limited" })).toEqual({
      latest: null,
      prerelease: null,
    });
  });

  it("reads a sha256sum listing, with or without ./", () => {
    expect(checksumOf(sumsOf("0.3.0"), "tokuly-0.3.0-android.apk")).toBe(SHA);
    expect(checksumOf(`${SHA} *tokuly-0.3.0-android.apk`, "tokuly-0.3.0-android.apk")).toBe(SHA);
    expect(checksumOf(sumsOf("0.3.0"), "tokuly-0.3.1-android.apk")).toBeNull();
  });
});

/** GitHub, offline: the list, and each release's SHA256SUMS. */
function gitHub(list: unknown, sums: Record<string, string | number> = {}, status = 200) {
  return vi.fn(async (url: string | URL | Request) => {
    const address = String(url);
    if (address.startsWith("https://api.github.com/"))
      return new Response(JSON.stringify(list), { status });
    const version = /\/download\/v([^/]+)\/SHA256SUMS$/.exec(address)?.[1] ?? "";
    const answer = sums[version] ?? sumsOf(version);
    return typeof answer === "number"
      ? new Response("", { status: answer })
      : new Response(answer, { status: 200 });
  });
}

describe("lookUpReleases", () => {
  beforeEach(() => forgetReleases());
  let now = 0;
  const clock = () => now;
  beforeEach(() => {
    now = 0;
  });

  it("offers the newest release and pre-release with their APK and its checksum", async () => {
    const look = gitHub([release("0.4.0-rc.1", true), release("0.3.0", false)]);
    expect(await lookUpReleases(null, look as typeof fetch, clock)).toEqual({
      published: { latest: "0.3.0", prerelease: "0.4.0-rc.1" },
      releases: {
        stable: {
          version: "0.3.0",
          url: `${TAG}0.3.0`,
          publishedAt: "2026-12-11T16:49:46Z",
          apk: {
            url: `${DOWNLOAD}0.3.0/tokuly-0.3.0-android.apk`,
            sha256: SHA,
            size: 275244036,
          },
        },
        prerelease: expect.objectContaining({
          version: "0.4.0-rc.1",
          apk: expect.objectContaining({ sha256: SHA }),
        }),
      },
    });
    // The list and the two checksum files: three requests.
    expect(look).toHaveBeenCalledTimes(3);
  });

  it("gives no APK without its checksum line, or from anywhere but the release downloads", async () => {
    const look = gitHub(
      [
        release("0.4.0-rc.1", true, {
          apkUrl: "https://example.com/tokuly-0.4.0-rc.1-android.apk",
        }),
        release("0.3.0-rc.9", true),
        release("0.3.0", false),
      ],
      { "0.3.0": `${SHA}  ./something-else.apk\n` },
    );
    const { releases, published } = await lookUpReleases(null, look as typeof fetch, clock);
    // A release whose APK is not at GitHub's own address is no app release at all.
    expect(published.prerelease).toBe("0.3.0-rc.9");
    expect(releases.prerelease?.apk?.url).toBe(
      `${DOWNLOAD}0.3.0-rc.9/tokuly-0.3.0-rc.9-android.apk`,
    );
    expect(releases.stable).toMatchObject({ version: "0.3.0", apk: null });
  });

  it("offers only the version set by hand, in its channel", async () => {
    const look = gitHub([release("0.4.0-rc.1", true), release("0.3.0-rc.8", true)]);
    const { releases } = await lookUpReleases("0.3.0-rc.8", look as typeof fetch, clock);
    expect(releases.stable).toBeNull();
    expect(releases.prerelease).toMatchObject({ version: "0.3.0-rc.8", apk: { sha256: SHA } });
    forgetReleases();
    const missing = await lookUpReleases("0.9.0", look as typeof fetch, clock);
    expect(missing.releases).toEqual({ stable: null, prerelease: null });
  });

  it("asks GitHub once an hour, shared by every request", async () => {
    const look = gitHub([release("0.3.0", false)]);
    const [first, second] = await Promise.all([
      lookUpReleases(null, look as typeof fetch, clock),
      lookUpReleases(null, look as typeof fetch, clock),
    ]);
    expect(first.published).toEqual({ latest: "0.3.0", prerelease: null });
    expect(second).toEqual(first);
    expect(look).toHaveBeenCalledTimes(2);
    now = 59 * 60_000;
    await lookUpReleases(null, look as typeof fetch, clock);
    expect(look).toHaveBeenCalledTimes(2);
    now = 61 * 60_000;
    await lookUpReleases(null, look as typeof fetch, clock);
    expect(look).toHaveBeenCalledTimes(4);
  });

  it("offers nothing when GitHub fails, and looks again sooner", async () => {
    const refused = gitHub({ message: "rate limited" }, {}, 403);
    expect(await lookUpReleases(null, refused as typeof fetch, clock)).toEqual({
      published: { latest: null, prerelease: null },
      releases: { stable: null, prerelease: null },
    });
    const offline = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    now = 9 * 60_000;
    await lookUpReleases(null, offline as typeof fetch, clock);
    expect(offline).not.toHaveBeenCalled();
    now = 11 * 60_000;
    expect((await lookUpReleases(null, offline as typeof fetch, clock)).releases).toEqual({
      stable: null,
      prerelease: null,
    });
    expect(refused).toHaveBeenCalledTimes(1);
    expect(offline).toHaveBeenCalledTimes(1);
  });

  it("keeps the release but not its APK when its checksums cannot be read, and looks again sooner", async () => {
    const look = gitHub([release("0.3.0", false)], { "0.3.0": 502 });
    const { releases } = await lookUpReleases(null, look as typeof fetch, clock);
    expect(releases.stable).toMatchObject({ version: "0.3.0", apk: null });
    now = 11 * 60_000;
    await lookUpReleases(null, look as typeof fetch, clock);
    expect(look).toHaveBeenCalledTimes(4);
  });
});

describe("apple-app-site-association", () => {
  it("names the app and the pages it has screens for, each with everything under it", () => {
    const association = appleAppSiteAssociation({
      TOKULY_IOS_APP_ID: " ABCDE12345.app.tokuly.mobile , not-an-id",
    }) as {
      webcredentials: { apps: string[] };
      applinks: { details: { appIDs: string[]; components: { "/": string }[] }[] };
    };
    const [detail] = association.applinks.details;
    expect(detail?.appIDs).toEqual(["ABCDE12345.app.tokuly.mobile"]);
    // A password manager offers the web credentials in the app.
    expect(association.webcredentials.apps).toEqual(["ABCDE12345.app.tokuly.mobile"]);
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
