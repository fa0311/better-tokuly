import { type common, plans } from "@tokuly/api";
import { RememberedFreeAudience, rememberedFreeAudienceText } from "@tokuly/core/plans";
import { readStorage } from "@tokuly/core/stored";

/**
 * What only the browser keeps of ひま: the audience chosen last time. When a
 * status runs, ends and how it reads are `@tokuly/core/plans`' (`free.ts`).
 */

/** Per account: several people may use one browser, and their audiences are their own. */
const AUDIENCE_PREFIX = "tokuly.plans.freeAudience.";
const audienceKey = (userId: string) => `${AUDIENCE_PREFIX}${userId}`;

/** The audience this account chose last time, so setting a status again stays two taps. */
export function rememberedAudience(userId: string): {
  audience: plans.FreeAudience;
  chosenIds: string[];
} {
  const stored = readStorage(
    () => window.localStorage,
    audienceKey(userId),
    RememberedFreeAudience,
  );
  return stored ?? { audience: plans.FreeAudience.FRIENDS, chosenIds: [] };
}

export function rememberAudience(
  userId: string,
  audience: plans.FreeAudience,
  chosen: common.UserSummary[],
): void {
  try {
    const text = rememberedFreeAudienceText(audience, chosen);
    if (text) window.localStorage.setItem(audienceKey(userId), text);
    else window.localStorage.removeItem(audienceKey(userId));
  } catch {
    // Not remembered, then.
  }
}
