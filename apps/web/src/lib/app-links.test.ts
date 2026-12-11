import { describe, expect, it } from "vitest";
import { appleAppSiteAssociation, appStores, assetLinks } from "./app-links";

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

describe("appStores", () => {
  it("names only https store pages, by platform", () => {
    expect(
      appStores({
        TOKULY_ANDROID_STORE_URL:
          " https://play.google.com/store/apps/details?id=app.tokuly.mobile ",
        TOKULY_IOS_STORE_URL: "http://apps.apple.com/app/id1",
      }),
    ).toEqual({
      android: "https://play.google.com/store/apps/details?id=app.tokuly.mobile",
      ios: null,
      latest: null,
      minimum: null,
    });
    expect(appStores({})).toEqual({ android: null, ios: null, latest: null, minimum: null });
  });

  it("names the current app versions, and without a store page points Android at the release", () => {
    expect(
      appStores({
        TOKULY_APP_LATEST_VERSION: " v0.3.0-rc.8 ",
        TOKULY_APP_MINIMUM_VERSION: "0.2",
      }),
    ).toEqual({
      android: "https://github.com/fa0311/better-tokuly/releases/tag/v0.3.0-rc.8",
      ios: null,
      latest: "0.3.0-rc.8",
      minimum: null,
    });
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
