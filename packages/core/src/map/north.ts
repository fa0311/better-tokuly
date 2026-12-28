/** Whether the map no longer looks straight down with north at the top: then it has a compass that leads back. */
export function isTurned({ bearing, pitch }: { bearing: number; pitch: number }): boolean {
  // One map says 359 degrees, the other -1.
  const off = Math.abs(((((bearing + 180) % 360) + 360) % 360) - 180);
  return off > 1 || pitch > 1;
}
