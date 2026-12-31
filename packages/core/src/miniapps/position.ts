import type { Position } from "@tokuly/miniapp/protocol";
import type { Asked } from "./page";

/** What each app does for a position, once the person said yes on Tokuly's sheet. */
export interface PositionHost {
  /** Whether the device lets Tokuly read its position; asks the system where it was never asked. */
  allowed(): Promise<boolean>;
  /** One reading. Nothing, or a failure, when the device does not know where it is. */
  read(): Promise<Position | undefined>;
  /** Tells the person that it does not. */
  unknown(): void;
}

/**
 * Hands one reading of the device's position to the mini app that asked for it, and to nobody else:
 * Tokuly neither keeps it nor sends it to its server.
 */
export async function handPosition(
  asked: Asked,
  { allowed, read, unknown }: PositionHost,
): Promise<void> {
  if (!(await allowed().catch(() => false)))
    return asked.refuse("POSITION_UNAVAILABLE", "the device does not give Tokuly its position");
  // Another page is in the frame by now: the device is not asked for nobody.
  if (asked.gone()) return;
  const position = await read().catch(() => undefined);
  if (position) return asked.answer(position);
  unknown();
  asked.refuse("POSITION_UNAVAILABLE", "the device does not know where it is");
}
