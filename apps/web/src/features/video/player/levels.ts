/** One rung of the quality ladder, as the menu lists it. */
export interface QualityLevel {
  /** Index in the stream's level list (what `setLevel` takes). */
  index: number;
  height: number;
}

/**
 * The qualities to choose from. A stream may have each size in two codecs: the menu lists a size
 * once, in the codec that is playing (`playing`: its level, -1 before any), so that a choice does
 * not change the codec too.
 */
export function qualityLevels(
  levels: readonly { height: number; codecSet: string }[],
  playing: number,
): QualityLevel[] {
  const codec = levels[playing]?.codecSet;
  const byHeight = new Map<number, QualityLevel>();
  levels.forEach((level, index) => {
    if (level.height > 0 && (level.codecSet === codec || !byHeight.has(level.height)))
      byHeight.set(level.height, { index, height: level.height });
  });
  return [...byHeight.values()];
}
