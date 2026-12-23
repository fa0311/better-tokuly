import type { common } from "@tokuly/api";

/**
 * The rendition of `image` for a box whose longest edge is `pixels` on a
 * screen of `density` (2 when nothing says otherwise): the smallest that
 * covers it, else the largest there is. As the server gave it (a path or a
 * URL). The one place that chooses: `image.url` itself is the largest, for
 * looking at full screen, never for a thumbnail.
 */
export function imageUrl(
  image: common.Image | undefined,
  pixels: number,
  density = 2,
): string | undefined {
  if (!image) return undefined;
  const fitting = image.variants
    .filter((variant) => variant.size >= pixels * density)
    .sort((a, b) => a.size - b.size)[0];
  return fitting?.url || image.url || undefined;
}
