import { APP_PATHS } from "@tokuly/core/links/app";
import { compareVersions, isPrerelease } from "@tokuly/core/server";

/**
 * Android App Links: a phone opens this instance's links (an invite) in the
 * app instead of the browser once the instance says which app may, and a
 * password manager offers the credentials saved for this instance's web
 * pages in the app (`get_login_creds`). That is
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
      relation: [
        "delegate_permission/common.handle_all_urls",
        "delegate_permission/common.get_login_creds",
      ],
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
 * app (its Apple app ID: the builder's team and the bundle ID), the pages it opens, and — under
 * `webcredentials` — that a password manager may offer the credentials saved for this
 * instance's web pages in the app: the ones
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
    webcredentials: { apps: appIDs },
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
  /**
   * The official releases on offer, for an app installed from GitHub's APK to update itself:
   * the newest release and pre-release, or only the version set by hand.
   */
  releases: Releases;
}

/** An official release of the app on GitHub. */
export interface AppRelease {
  version: string;
  /** Its release page. */
  url: string;
  /** When it was published (ISO 8601). */
  publishedAt: string;
  /** Its Android APK, `null` without one or without its line in the release's `SHA256SUMS`. */
  apk: { url: string; sha256: string; size: number } | null;
}

export interface Releases {
  stable: AppRelease | null;
  prerelease: AppRelease | null;
}

/** The newest release and pre-release of the app (`null` where there is none). */
export interface Published {
  latest: string | null;
  prerelease: string | null;
}

/** What GitHub says is published: the versions, and the releases on offer. */
export interface Found {
  published: Published;
  releases: Releases;
}

const NOTHING_FOUND: Found = {
  published: { latest: null, prerelease: null },
  releases: { stable: null, prerelease: null },
};

/** Where the official builds of the app are published, each release with its APK. */
const RELEASES = "https://github.com/fa0311/better-tokuly/releases";
/** The only addresses files of a release are ever taken from. */
const DOWNLOADS = `${RELEASES}/download/`;
/** The same releases as GitHub's API lists them, newest first. */
const RELEASES_API = "https://api.github.com/repos/fa0311/better-tokuly/releases?per_page=30";

const versionOf = (value: string | undefined) => {
  const trimmed = value?.trim().replace(/^v/, "") ?? "";
  return /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(trimmed) ? trimmed : null;
};

/** One official release, as read from GitHub's list. */
export interface Listed {
  version: string;
  prerelease: boolean;
  publishedAt: string;
  /** The APK (`tokuly-<version>-android.apk`) and the checksums file, where the release has them. */
  apk: { url: string; size: number } | null;
  sums: string | null;
}

const download = (value: unknown): string | null =>
  typeof value === "string" && value.startsWith(DOWNLOADS) && !/[\s?#]/.test(value) ? value : null;

/** The releases in GitHub's list of releases that count: never a draft, only `vX.Y.Z[-pre]` tags. */
export function listedReleases(list: unknown): Listed[] {
  if (!Array.isArray(list)) return [];
  const listed: Listed[] = [];
  for (const release of list as {
    tag_name?: unknown;
    draft?: unknown;
    prerelease?: unknown;
    published_at?: unknown;
    assets?: { name?: unknown; size?: unknown; browser_download_url?: unknown }[];
  }[]) {
    if (release?.draft !== false) continue;
    const version = versionOf(typeof release.tag_name === "string" ? release.tag_name : "");
    if (!version || typeof release.published_at !== "string") continue;
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const named = (name: string) => assets.find((asset) => asset?.name === name);
    const apk = named(`tokuly-${version}-android.apk`);
    const apkUrl = download(apk?.browser_download_url);
    const size = apk?.size;
    listed.push({
      version,
      // GitHub's flag and the version agree on what a pre-release is; either makes one.
      prerelease: release.prerelease === true || isPrerelease(version),
      publishedAt: release.published_at,
      apk:
        apkUrl && typeof size === "number" && Number.isSafeInteger(size) && size > 0
          ? { url: apkUrl, size }
          : null,
      sums: download(named("SHA256SUMS")?.browser_download_url),
    });
  }
  return listed;
}

/**
 * The newest release and pre-release in GitHub's list of releases. Drafts never count, nor a
 * release without the app (its APK: a server-only release has none).
 */
export function newestPublished(list: unknown): Published {
  const newest: Published = { latest: null, prerelease: null };
  for (const release of listedReleases(list)) {
    if (!release.apk) continue;
    const channel: keyof Published = release.prerelease ? "prerelease" : "latest";
    const held = newest[channel];
    if (!held || (compareVersions(release.version, held) ?? 0) > 0)
      newest[channel] = release.version;
  }
  return newest;
}

/** The SHA-256 a `sha256sum` listing gives `name` (`<hex>  ./<name>`), lower-case; `null` without one. */
export function checksumOf(sums: string, name: string): string | null {
  for (const line of sums.split("\n")) {
    const match = /^([0-9a-fA-F]{64}) [ *]?(?:\.\/)?(.+?)\s*$/.exec(line);
    if (match?.[2] === name) return match[1]?.toLowerCase() ?? null;
  }
  return null;
}

/** How long an answer of GitHub's is used; a failed look is retried sooner. */
const KEPT_MS = 60 * 60_000;
const FAILED_KEPT_MS = 10 * 60_000;
const TIMEOUT_MS = 3000;
/** A checksums file is a line per file of the release: anything much larger is not one. */
const MAX_SUMS_BYTES = 64 * 1024;
let kept: { at: number; for: number; pinned: string | null; found: Found } | null = null;
let looking: { pinned: string | null; found: Promise<Found> } | null = null;

const HEADERS = { "user-agent": "Tokuly" };

/** Reads one release's checksums file and makes the release's entry; `ok` is false when the file could not be read. */
async function releaseOf(
  release: Listed,
  look: typeof fetch,
): Promise<{ release: AppRelease; ok: boolean }> {
  const entry: AppRelease = {
    version: release.version,
    url: `${RELEASES}/tag/v${release.version}`,
    publishedAt: release.publishedAt,
    apk: null,
  };
  if (!release.apk || !release.sums) return { release: entry, ok: true };
  try {
    const response = await look(release.sums, {
      headers: HEADERS,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const text = response.ok ? await response.text() : "";
    if (!response.ok || text.length > MAX_SUMS_BYTES) return { release: entry, ok: false };
    const sha256 = checksumOf(text, `tokuly-${release.version}-android.apk`);
    return { release: sha256 ? { ...entry, apk: { ...release.apk, sha256 } } : entry, ok: true };
  } catch {
    return { release: entry, ok: false };
  }
}

/**
 * What GitHub says is published: the app's newest release and pre-release, and the releases on
 * offer with their APK and its checksum (those two, or only `pinned`, the version set by hand,
 * in its channel). One look per server process per hour (the list, and the checksums of the
 * releases on offer), shared by every request and by the requests that come while it runs.
 * Nothing on a failure (a timeout, a refusal, an answer that is not a list), and the server
 * answers as if nothing were set; a failed look is retried after ten minutes.
 */
export async function lookUpReleases(
  pinned: string | null,
  look: typeof fetch = fetch,
  now: () => number = Date.now,
): Promise<Found> {
  if (kept && kept.pinned === pinned && now() - kept.at < kept.for) return kept.found;
  if (looking?.pinned === pinned) return looking.found;
  const found = (async () => {
    let result = NOTHING_FOUND;
    let ok = false;
    try {
      const response = await look(RELEASES_API, {
        headers: { ...HEADERS, accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) {
        const list = await response.json();
        const listed = listedReleases(list);
        const published = newestPublished(list);
        const named = (version: string | null) =>
          (version && listed.find((release) => release.version === version)) || null;
        const pin = named(pinned);
        const [stable, prerelease] = await Promise.all(
          (pinned
            ? [pin && !pin.prerelease ? pin : null, pin?.prerelease ? pin : null]
            : [named(published.latest), named(published.prerelease)]
          ).map((release) => (release ? releaseOf(release, look) : null)),
        );
        result = {
          published,
          releases: { stable: stable?.release ?? null, prerelease: prerelease?.release ?? null },
        };
        ok = stable?.ok !== false && prerelease?.ok !== false;
      }
    } catch {
      // Offline, slow or refused: no update is offered until the next look.
    }
    kept = { at: now(), for: ok ? KEPT_MS : FAILED_KEPT_MS, pinned, found: result };
    return result;
  })().finally(() => {
    looking = null;
  });
  looking = { pinned, found };
  return found;
}

/** For tests: forgets what was looked up. */
export function forgetReleases(): void {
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
 * Unless a latest version is set, the versions are `found`'s: the newest official release and
 * pre-release on GitHub (`lookUpReleases`). Only `https` addresses and `x.y.z[-pre]` versions
 * count. Without a store page for Android, Android is pointed at the official release of the
 * version (its APK): for the web, the newest release, else the newest pre-release.
 */
export function appStores(
  env: Record<string, string | undefined>,
  found: Found = NOTHING_FOUND,
): AppStores {
  const url = (value: string | undefined) => {
    const trimmed = value?.trim() ?? "";
    return /^https:\/\/\S+$/.test(trimmed) ? trimmed : null;
  };
  const set = versionOf(env.TOKULY_APP_LATEST_VERSION);
  const { latest, prerelease } = set ? { latest: set, prerelease: null } : found.published;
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
    releases: found.releases,
  };
}

/** `/app-stores.json`'s answer, with GitHub's releases (only the one set by hand, when one is). */
export async function currentAppStores(
  env: Record<string, string | undefined>,
): Promise<AppStores> {
  return appStores(env, await lookUpReleases(versionOf(env.TOKULY_APP_LATEST_VERSION)));
}
