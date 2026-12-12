/**
 * Whether the installed app is behind what the server says is current (`/app-stores.json`'s
 * `latest` and `minimum`). Versions are `x.y.z` with an optional pre-release (`0.3.0-rc.8`), ordered
 * as Semantic Versioning orders them: a pre-release comes before its release, `rc.8` before `rc.10`.
 * A version that is not one (a development build's `dev`) is never behind.
 */

interface Parsed {
  core: [number, number, number];
  pre: string[];
}

function parse(version: string): Parsed | null {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(version.trim());
  if (!match) return null;
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    pre: match[4] ? match[4].split(".") : [],
  };
}

function comparePre(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return b.length - a.length; // a release is after its pre-releases
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const left = a[i];
    const right = b[i];
    if (left === undefined) return -1;
    if (right === undefined) return 1;
    const leftNumber = /^\d+$/.test(left);
    const rightNumber = /^\d+$/.test(right);
    if (leftNumber && rightNumber) {
      if (Number(left) !== Number(right)) return Number(left) - Number(right);
    } else if (leftNumber !== rightNumber) {
      return leftNumber ? -1 : 1;
    } else if (left !== right) {
      return left < right ? -1 : 1;
    }
  }
  return 0;
}

/** Negative when `a` is older than `b`, positive when newer, 0 when the same; `null` when either is not a version. */
export function compareVersions(a: string, b: string): number | null {
  const left = parse(a);
  const right = parse(b);
  if (!left || !right) return null;
  for (let i = 0; i < 3; i++) {
    const difference = (left.core[i] ?? 0) - (right.core[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return comparePre(left.pre, right.pre);
}

/** Whether `installed` is older than `target` (never when either is not a version, or no target is set). */
export function olderThan(installed: string, target: string | null | undefined): boolean {
  if (!target) return false;
  const order = compareVersions(installed, target);
  return order !== null && order < 0;
}

/** Whether `version` is a pre-release (`0.3.0-rc.8`); `false` for a release or anything that is not a version. */
export function isPrerelease(version: string): boolean {
  const parsed = parse(version);
  return parsed !== null && parsed.pre.length > 0;
}

/**
 * The version to offer `installed`, of what the server publishes (`latest`, the newest release;
 * `prerelease`, the newest pre-release): an app on a pre-release takes the newer of the two, an
 * app on a release only a newer release. `null` when nothing newer is out.
 */
export function updateFor(
  installed: string,
  published: { latest?: string | null; prerelease?: string | null },
): string | null {
  const channel = isPrerelease(installed);
  let best: string | null = null;
  for (const candidate of [published.latest, published.prerelease]) {
    if (!candidate || (!channel && isPrerelease(candidate))) continue;
    if (!olderThan(installed, candidate)) continue;
    if (best === null || (compareVersions(candidate, best) ?? 0) > 0) best = candidate;
  }
  return best;
}

/** One official release on offer (`/app-stores.json`'s `releases`), with its APK when it has one. */
export interface OfferedRelease {
  version: string;
  url: string;
  publishedAt?: string | null;
  apk: { url: string; sha256: string; size: number } | null;
}

/**
 * The release an app installed from GitHub's APK updates itself to, of `releases` (`stable`, the
 * newest release; `prerelease`, the newest pre-release), by the same channel rule as `updateFor`:
 * an app on a pre-release takes the newer of the two, an app on a release only a newer release.
 * `null` when nothing newer is out.
 */
export function releaseFor(
  installed: string,
  releases:
    | { stable?: OfferedRelease | null; prerelease?: OfferedRelease | null }
    | null
    | undefined,
): OfferedRelease | null {
  const stable = releases?.stable ?? null;
  const prerelease = releases?.prerelease ?? null;
  const version = updateFor(installed, {
    latest: stable?.version,
    prerelease: prerelease?.version,
  });
  if (!version) return null;
  return stable?.version === version ? stable : prerelease;
}
