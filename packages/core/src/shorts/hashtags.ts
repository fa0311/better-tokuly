import { compactCount } from "../engagement/model";

/** How many shorts a tag has and how often they were played, each count in its own number. */
export function hashtagCounts(
  t: (key: string, values: Record<string, unknown>) => string,
  language: string,
  { shortCount, viewCount }: { shortCount: bigint | number; viewCount: bigint | number },
): string {
  const said = (key: string, value: bigint | number) =>
    t(key, { count: Number(value), formatted: compactCount(Number(value), language) });
  return t("hashtag.counts", {
    shorts: said("hashtag.shorts", shortCount),
    views: said("hashtag.views", viewCount),
  });
}
