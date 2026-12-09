import { describe, expect, it } from "vitest";
import { appStores, assetLinks } from "./app-links";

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
    });
    expect(appStores({})).toEqual({ android: null, ios: null });
  });
});
