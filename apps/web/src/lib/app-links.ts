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

/** Where this instance's app is to be had, by platform (`null` where nothing is set), and which versions are current. */
export interface AppStores {
  android: string | null;
  ios: string | null;
  /** The newest published version of the app (`0.3.0`, `0.3.0-rc.8`): an older one offers updating. */
  latest: string | null;
  /** The oldest version that still works with this server: an older one only offers updating. */
  minimum: string | null;
}

/** Where the official builds of the app are published, each release with its APK. */
const RELEASES = "https://github.com/fa0311/better-tokuly/releases";

/**
 * Where the deployment's app is and which versions are current, from its
 * environment. The web offers the app on a phone where its platform has an
 * address (otherwise installing the web to the home screen); the app reads
 * the versions to offer an update, or to require one:
 *
 *   TOKULY_ANDROID_STORE_URL     the Play Store (or another store's) page of the app
 *   TOKULY_IOS_STORE_URL         the App Store page of the app
 *   TOKULY_APP_LATEST_VERSION    the newest app version people should have
 *   TOKULY_APP_MINIMUM_VERSION   the oldest app version that still works here
 *
 * Only `https` addresses and `x.y.z[-pre]` versions count. Without a store
 * page for Android, a set latest version points Android at the official
 * release of that version (its APK) on GitHub.
 */
export function appStores(env: Record<string, string | undefined>): AppStores {
  const url = (value: string | undefined) => {
    const trimmed = value?.trim() ?? "";
    return /^https:\/\/\S+$/.test(trimmed) ? trimmed : null;
  };
  const version = (value: string | undefined) => {
    const trimmed = value?.trim().replace(/^v/, "") ?? "";
    return /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(trimmed) ? trimmed : null;
  };
  const latest = version(env.TOKULY_APP_LATEST_VERSION);
  return {
    android: url(env.TOKULY_ANDROID_STORE_URL) ?? (latest ? `${RELEASES}/tag/v${latest}` : null),
    ios: url(env.TOKULY_IOS_STORE_URL),
    latest,
    minimum: version(env.TOKULY_APP_MINIMUM_VERSION),
  };
}
