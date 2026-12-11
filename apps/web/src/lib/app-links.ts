import { APP_PATHS } from "@tokuly/core/links/app";
import { compareVersions, isPrerelease } from "@tokuly/core/server";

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
  /** The Android store page, else the official release page (with its APK) of the version the web offers. */
  android: string | null;
  ios: string | null;
  /**
   * The newest release of the app (`0.3.0`), or the version set by hand (which may be a
   * pre-release): an older app offers updating. Apps before pre-release channels read only this.
   */
  latest: string | null;
  /** The newest pre-release (`0.3.0-rc.8`): offered only to an app on a pre-release itself. */
  prerelease: string | null;
  /** Where Android gets `prerelease`: the store page, else its official release page. */
  androidPrerelease: string | null;
  /** The oldest version that still works with this server: an older one only offers updating. */
  minimum: string | null;
}

/** The newest release and pre-release of the app (`null` where there is none). */
export interface Published {
  latest: string | null;
  prerelease: string | null;
}

const NOTHING_PUBLISHED: Published = { latest: null, prerelease: null };

/** Where the official builds of the app are published, each release with its APK. */
const RELEASES = "https://github.com/fa0311/better-tokuly/releases";
/** The same releases as GitHub's API lists them, newest first. */
const RELEASES_API = "https://api.github.com/repos/fa0311/better-tokuly/releases?per_page=30";

const versionOf = (value: string | undefined) => {
  const trimmed = value?.trim().replace(/^v/, "") ?? "";
  return /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(trimmed) ? trimmed : null;
};

/**
 * The newest release and pre-release in GitHub's list of releases. Drafts never count, nor a
 * release without the app (an APK among its files: a server-only release has none).
 */
export function newestPublished(releases: unknown): Published {
  const newest: Published = { latest: null, prerelease: null };
  if (!Array.isArray(releases)) return newest;
  for (const release of releases as {
    tag_name?: unknown;
    draft?: unknown;
    prerelease?: unknown;
    assets?: { name?: unknown }[];
  }[]) {
    if (release?.draft !== false) continue;
    const version = versionOf(typeof release.tag_name === "string" ? release.tag_name : "");
    const hasApp = release.assets?.some(
      (asset) => typeof asset?.name === "string" && asset.name.endsWith(".apk"),
    );
    if (!version || !hasApp) continue;
    // GitHub's flag and the version agree on what a pre-release is; either makes one.
    const channel: keyof Published =
      release.prerelease === true || isPrerelease(version) ? "prerelease" : "latest";
    const held = newest[channel];
    if (!held || (compareVersions(version, held) ?? 0) > 0) newest[channel] = version;
  }
  return newest;
}

/** How long an answer of GitHub's is used; a failed look is retried sooner. */
const KEPT_MS = 60 * 60_000;
const FAILED_KEPT_MS = 10 * 60_000;
const TIMEOUT_MS = 3000;
let kept: { at: number; for: number; published: Published } | null = null;
let looking: Promise<Published> | null = null;

/**
 * The app's newest release and pre-release on GitHub: one look per server process per hour, shared
 * by every request (and by the requests that come while it runs). Nothing published on any
 * failure (a timeout, a refusal, an answer that is not a list), and the server answers as if
 * nothing were set.
 */
export async function publishedVersions(
  look: typeof fetch = fetch,
  now: () => number = Date.now,
): Promise<Published> {
  if (kept && now() - kept.at < kept.for) return kept.published;
  looking ??= (async () => {
    let published = NOTHING_PUBLISHED;
    let ok = false;
    try {
      const response = await look(RELEASES_API, {
        headers: { accept: "application/vnd.github+json", "user-agent": "Tokuly" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) {
        published = newestPublished(await response.json());
        ok = true;
      }
    } catch {
      // Offline, slow or refused: no update is offered until the next look.
    }
    kept = { at: now(), for: ok ? KEPT_MS : FAILED_KEPT_MS, published };
    return published;
  })().finally(() => {
    looking = null;
  });
  return looking;
}

/** For tests: forgets what was looked up. */
export function forgetPublishedVersions(): void {
  kept = null;
  looking = null;
}

/**
 * Where the deployment's app is and which versions are current. The web offers the app on a
 * phone where its platform has an address (otherwise installing the web to the home screen); the
 * app reads the versions to offer an update, or to require one. From the environment:
 *
 *   TOKULY_ANDROID_STORE_URL     the Play Store (or another store's) page of the app
 *   TOKULY_IOS_STORE_URL         the App Store page of the app
 *   TOKULY_APP_LATEST_VERSION    the newest app version people should have, instead of GitHub's
 *   TOKULY_APP_MINIMUM_VERSION   the oldest app version that still works here
 *
 * Unless a latest version is set, the versions are `published`: the newest official release and
 * pre-release on GitHub (`publishedVersions`). Only `https` addresses and `x.y.z[-pre]` versions
 * count. Without a store page for Android, Android is pointed at the official release of the
 * version (its APK): for the web, the newest release, else the newest pre-release.
 */
export function appStores(
  env: Record<string, string | undefined>,
  published: Published = NOTHING_PUBLISHED,
): AppStores {
  const url = (value: string | undefined) => {
    const trimmed = value?.trim() ?? "";
    return /^https:\/\/\S+$/.test(trimmed) ? trimmed : null;
  };
  const set = versionOf(env.TOKULY_APP_LATEST_VERSION);
  const { latest, prerelease } = set ? { latest: set, prerelease: null } : published;
  const store = url(env.TOKULY_ANDROID_STORE_URL);
  const release = (version: string | null) =>
    store ?? (version ? `${RELEASES}/tag/v${version}` : null);
  return {
    android: release(latest ?? prerelease),
    ios: url(env.TOKULY_IOS_STORE_URL),
    latest,
    prerelease,
    androidPrerelease: prerelease ? release(prerelease) : null,
    minimum: versionOf(env.TOKULY_APP_MINIMUM_VERSION),
  };
}

/** `/app-stores.json`'s answer: GitHub is asked only when no latest version is set by hand. */
export async function currentAppStores(
  env: Record<string, string | undefined>,
): Promise<AppStores> {
  return appStores(
    env,
    versionOf(env.TOKULY_APP_LATEST_VERSION) ? NOTHING_PUBLISHED : await publishedVersions(),
  );
}
