import type { OwnPosition } from "@tokuly/core/map";
import { positionSoon } from "#/platform/location";
import { useLocations } from "./locations-store";
import { sendFix, sharingAccount } from "./sharing";

/** A fix this recent stands for where the phone is now. */
const FRESH_FIX_MS = 10_000;

/**
 * Where the phone is now, once the server has it too: a bump counts only there, and what is posted
 * goes on the map there. Only for an account that shares from here, so it never prompts; `null`
 * when it does not, or the phone knows no position.
 */
export async function reportFreshFix(): Promise<OwnPosition | null> {
  const userId = sharingAccount();
  if (!userId) return null;
  const known = useLocations.getState().own;
  const position =
    known && Date.now() - known.recordedAt <= FRESH_FIX_MS
      ? known
      : ((await positionSoon()) ?? known);
  if (!position || (await sendFix(position, userId)) === null) return null;
  return position;
}
