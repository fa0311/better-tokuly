import { Parser } from "m3u8-parser";

/** One quality of a stream: the size of its picture. */
export interface Quality {
  width: number;
  height: number;
}

/** What a quality is called: its short side, also for a stream held upright. */
export const sideOf = ({ width, height }: Quality): number => Math.min(width, height);

/** The qualities to choose from, the best first, each once; one whose size is not known yet is none. */
export function qualitiesOf(sizes: readonly Partial<Quality>[]): Quality[] {
  const bySide = new Map<number, Quality>();
  for (const { width = 0, height = 0 } of sizes) {
    const side = sideOf({ width, height });
    if (side > 0 && !bySide.has(side)) bySide.set(side, { width, height });
  }
  return [...bySide.values()].sort((a, b) => sideOf(b) - sideOf(a));
}

/** The qualities a stream's playlist names now, read beside the player that plays. */
export async function readQualities(url: string, signal: AbortSignal): Promise<Quality[]> {
  const answer = await fetch(url, { signal });
  if (!answer.ok) return [];
  const parser = new Parser();
  parser.push(await answer.text());
  parser.end();
  return qualitiesOf(
    (parser.manifest.playlists ?? []).map(({ attributes }) => attributes?.RESOLUTION ?? {}),
  );
}
