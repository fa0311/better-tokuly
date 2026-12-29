import { toMillis, type wallet } from "@tokuly/api";
import { timeLeft, type WalletLine } from "./format";

/** The daily login bonus as every app shows it. */

/** One day of the bonus ladder: taken, the one to take now, or still ahead. */
export interface BonusStep {
  day: number;
  coins: bigint;
  state: "done" | "next" | "ahead";
}

/** How many steps of the ladder show as collected in the current round. */
function collectedSteps(
  bonus: Pick<wallet.DailyBonus, "claimable" | "streak" | "nextCycleDay" | "cycle">,
): number {
  // Right after the last step the server already points at step 1 of the next
  // round; until tomorrow the finished round is what the person wants to see.
  if (!bonus.claimable && bonus.streak > 0 && bonus.nextCycleDay <= 1) return bonus.cycle.length;
  return Math.max(0, bonus.nextCycleDay - 1);
}

/** The reward ladder of the current round, with how far the person is on it. */
export function bonusLadder(
  bonus: Pick<wallet.DailyBonus, "claimable" | "streak" | "nextCycleDay" | "cycle">,
): BonusStep[] {
  const collected = collectedSteps(bonus);
  return bonus.cycle.map((coins, index) => {
    const day = index + 1;
    const next = bonus.claimable && day === bonus.nextCycleDay;
    return { day, coins, state: day <= collected ? "done" : next ? "next" : "ahead" };
  });
}

/**
 * How long until the next bonus, for under today's claim (`undefined`: the server names no time).
 */
export const nextBonusIn = (
  bonus: Pick<wallet.DailyBonus, "nextClaimAt">,
  now: number,
): WalletLine | undefined =>
  bonus.nextClaimAt &&
  timeLeft(toMillis(bonus.nextClaimAt), now, "bonus.nextInHours", "bonus.nextInMinutes");

/**
 * Whether the time of the next bonus came while the last answer still says no: the server is asked
 * again then, with every tick until it agrees (the device's clock may be ahead of the server's).
 */
export function bonusUnlocked(
  bonus: Pick<wallet.DailyBonus, "claimable" | "nextClaimAt"> | null | undefined,
  now: number,
): boolean {
  const at = toMillis(bonus?.nextClaimAt);
  return !!bonus && !bonus.claimable && at > 0 && now >= at;
}
