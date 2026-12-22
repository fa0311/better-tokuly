import { type common, plans } from "@tokuly/api";
import * as v from "valibot";
import { listOf } from "../stored";

/**
 * Who a ひま was shown to last time, as an app writes it down on the device: the next one starts
 * from it, so setting a status again stays two taps. Per account; the default is not written.
 */
export const RememberedFreeAudience = v.object({
  audience: v.picklist([plans.FreeAudience.BEST_FRIENDS, plans.FreeAudience.CHOSEN]),
  chosenIds: v.fallback(listOf(v.string()), []),
});

/** The text to keep after a status went out to `audience`; `null` when there is nothing to keep. */
export function rememberedFreeAudienceText(
  audience: plans.FreeAudience,
  chosen: common.UserSummary[],
): string | null {
  return audience === plans.FreeAudience.BEST_FRIENDS || audience === plans.FreeAudience.CHOSEN
    ? JSON.stringify({ audience, chosenIds: chosen.map((user) => user.id) })
    : null;
}
