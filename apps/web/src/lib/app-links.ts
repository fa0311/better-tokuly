import { APP_PATHS } from "@tokuly/core/links/app";

/**
 * Android App Links: a phone opens this instance's links (an invite) in the
 * app instead of the browser once the instance says which app may. That is
 * `/.well-known/assetlinks.json`, naming the app's package and the SHA-256
 * fingerprints of the keys it is signed with — the deployment's own build,
 * so they come from its environment:
 *
 *   TOKULY_ANDROID_PACKAGE        the application ID (app.tokuly.mobile)
 *   TOKULY_ANDROID_CERT_SHA256    fingerprints, comma-separated (AB:CD:…)
 *
 * `null` (and the page 404s) until a fingerprint is set: an instance without
 * its own app build links nothing.
 */
export function assetLinks(env: Record<string, string | undefined>): unknown[] | null {
  const fingerprints = (env.TOKULY_ANDROID_CERT_SHA256 ?? "")
    .split(",")
    .map((fingerprint) => fingerprint.trim().toUpperCase())
    .filter(Boolean);
  if (fingerprints.length === 0) return null;
  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: env.TOKULY_ANDROID_PACKAGE?.trim() || "app.tokuly.mobile",
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ];
}

/**
 * iOS Universal Links: the same for iPhones. `/.well-known/apple-app-site-association` names the
 * app (its Apple app ID: the builder's team and the bundle ID) and the pages it opens: the ones
 * the app has screens of its own for (`@tokuly/core/links`' `APP_PATHS`), each as the page
 * itself and everything under it. From the deployment's environment:
 *
 *   TOKULY_IOS_APP_ID    app IDs, comma-separated (ABCDE12345.app.tokuly.mobile)
 *
 * `null` (and the page 404s) until one is set.
 */
export function appleAppSiteAssociation(env: Record<string, string | undefined>): unknown | null {
  const appIDs = (env.TOKULY_IOS_APP_ID ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => /^[A-Z0-9]{10}\.[A-Za-z0-9.-]+$/.test(id));
  if (appIDs.length === 0) return null;
  return {
    applinks: {
      details: [
        {
          appIDs,
          components: APP_PATHS.flatMap((segment) => [
            { "/": `/${segment}` },
            { "/": `/${segment}/*` },
          ]),
        },
      ],
    },
  };
}

/** Where this instance's app is in the stores, by platform: `null` where none is set. */
export interface AppStores {
  android: string | null;
  ios: string | null;
}

/**
 * The store addresses of the deployment's app, from its environment; the web
 * offers the app on a phone where its platform has one (otherwise installing
 * the web to the home screen):
 *
 *   TOKULY_ANDROID_STORE_URL   the Play Store (or another store's) page of the app
 *   TOKULY_IOS_STORE_URL       the App Store page of the app
 *
 * Only `https` addresses count.
 */
export function appStores(env: Record<string, string | undefined>): AppStores {
  const url = (value: string | undefined) => {
    const trimmed = value?.trim() ?? "";
    return /^https:\/\/\S+$/.test(trimmed) ? trimmed : null;
  };
  return { android: url(env.TOKULY_ANDROID_STORE_URL), ios: url(env.TOKULY_IOS_STORE_URL) };
}
