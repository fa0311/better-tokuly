import type { LinkTarget } from "./links";

/**
 * The first path segments the app has screens of its own for, read from the link targets: what
 * the phone is told to open in the app instead of the browser (Android App Links, iOS Universal
 * Links). A target that opens the web view (`takesLink`) claims nothing: the browser shows that
 * page as well. One marked `unclaimed` claims nothing either.
 *
 * A target's first segment is read from its pattern, which must start in one of the shapes
 * every target has: `^\/word…`, `^\/(?:word\/more|other)…` or `^\/(?:word\/)?other…`. Another
 * shape throws, here and in the test that keeps the shared list in step
 * (`@tokuly/core/links`' `app-paths.json`): write the pattern so that its first segment can be
 * read.
 */
export function firstSegments(pattern: RegExp): string[] {
  const source = pattern.source;
  const word = "[a-z0-9-]+";
  const plain = source.match(new RegExp(`^\\^\\\\/(${word})(?=\\\\/|\\$|\\(|$)`));
  if (plain) return [plain[1] as string];
  const group = source.match(/^\^\\\/\(\?:([^()]+)\)(\?)?/);
  if (group) {
    const alternatives = (group[1] as string)
      .split("|")
      .map((alternative) => alternative.match(new RegExp(`^(${word})`))?.[1]);
    const after = group[2]
      ? source.slice(group[0].length).match(new RegExp(`^(${word})`))?.[1]
      : undefined;
    if (alternatives.every(Boolean) && (!group[2] || after))
      return [...(alternatives as string[]), ...(after ? [after] : [])];
  }
  throw new Error(`cannot read the first path segment of ${pattern}`);
}

/** Every first segment a native screen answers to, sorted. */
export function claimedSegments(targets: LinkTarget[]): string[] {
  const segments = new Set<string>();
  for (const target of targets)
    if (!target.takesLink && !target.unclaimed)
      for (const segment of firstSegments(target.path)) segments.add(segment);
  return [...segments].sort();
}
