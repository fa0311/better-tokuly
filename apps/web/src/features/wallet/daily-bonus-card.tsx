import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { wallet } from "@tokuly/api";
import {
  bonusClaimed,
  bonusLadder,
  bonusUnclear,
  bonusUnlocked,
  nextBonusIn,
  walletKeys,
  walletQueries,
} from "@tokuly/core/wallet";
import { Check, Flame, Gift } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { CoinIcon, Coins } from "#/components/ui/coins";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { SteadyText } from "#/components/ui/steady-text";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { walletClient } from "./api";
import { CoinBurst, useCoinBurst } from "./celebration";

const GiftMark = ({ wiggles = false }: { wiggles?: boolean }) => (
  <span
    className={cn(
      "sticker-sm grid size-12 shrink-0 place-items-center rounded-2xl bg-sun text-[#17122b]",
      wiggles && "animate-wiggle",
    )}
  >
    <Gift className="size-6" />
  </span>
);

/**
 * The daily login bonus: the reward ladder with the streak so far and the
 * claim, which is the one moment of the wallet that should feel like a prize.
 * Renders nothing on servers where the bonus is switched off.
 */
export function DailyBonusCard() {
  const { t } = useTranslation("wallet");
  const queryClient = useQueryClient();
  const { burst, fire } = useCoinBurst();
  /** Coins of the claim made on this screen just now (drives the reward state). */
  const [won, setWon] = useState<bigint | null>(null);

  const daily = useQuery(walletQueries.dailyBonus(walletClient));
  // Servers without the bonus have no card here.
  const { data: bonus } = daily;

  const claim = useMutation({
    mutationFn: () => walletClient().claimDailyBonus({}),
    onSuccess: (response) => {
      bonusClaimed(queryClient, response);
      setWon(response.coins);
      fire();
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "wallet" }));
      bonusUnclear(queryClient);
    },
  });

  // The next bonus waits: what was won belongs to the day before.
  const claimable = bonus?.claimable;
  useEffect(() => {
    if (claimable) setWon(null);
  }, [claimable]);

  if (notRead(daily)) {
    // The card with a week's ladder and the claim, so what is under it stays where it is.
    return (
      <Card className="p-4" aria-busy={daily.isPending}>
        <div className="flex items-center gap-3">
          <GiftMark />
          <div className="min-w-0 flex-1">
            <Heading level={3} className="min-h-6">
              {t("bonus.title")}
            </Heading>
            {daily.isPending ? (
              <Skeleton className="text-sm leading-snug">{t("bonus.leadClaimable")}</Skeleton>
            ) : (
              <SteadyText className="text-sm leading-snug" others={[t("bonus.leadClaimable")]}>
                {""}
              </SteadyText>
            )}
          </div>
        </div>
        <div className="mt-4 min-h-[10.625rem]">
          <NotRead
            query={daily}
            namespace="wallet"
            compact
            loading={
              <>
                <div className="grid grid-cols-7 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                    <Skeleton key={day} className="h-[4.375rem]" />
                  ))}
                </div>
                <Skeleton className="mt-4 h-14 rounded-full" />
              </>
            }
          />
        </div>
      </Card>
    );
  }
  if (!bonus || bonus.cycle.length === 0) return null;

  return (
    <Card className="relative p-4" role="region" aria-label={t("bonus.title")}>
      <div className="flex items-center gap-3">
        <GiftMark wiggles={bonus.claimable} />
        <div className="min-w-0 flex-1">
          {/* The streak stands beside the title, in its height: it comes with the first claim and moves nothing. */}
          <div className="flex min-h-6 items-center justify-between gap-2">
            <Heading level={3}>{t("bonus.title")}</Heading>
            {bonus.streak > 0 && (
              <Chip className="h-6 shrink-0 border-2 border-ink bg-coral text-[#17122b]">
                <Flame className="size-3.5" />
                {t("bonus.streak", { count: bonus.streak })}
              </Chip>
            )}
          </div>
          <p className="text-sm leading-snug text-ink-soft">
            {bonus.claimable ? t("bonus.leadClaimable") : t("bonus.leadClaimed")}
          </p>
        </div>
      </div>

      <Ladder bonus={bonus} />

      <div className="relative mt-4">
        {bonus.claimable ? (
          <Button
            variant="lime"
            size="lg"
            block
            loading={claim.isPending}
            onClick={() => claim.mutate()}
          >
            {t("bonus.claim")}
            <Coins amount={bonus.nextCoins} signed />
          </Button>
        ) : (
          <Claimed bonus={bonus} won={won} />
        )}
        <CoinBurst burst={burst} />
      </div>

      <p className="mt-3 text-center text-xs font-bold text-ink-faint">
        {t("bonus.record", { longest: bonus.longestStreak, total: bonus.totalClaims })}
      </p>
    </Card>
  );
}

/** The reward ladder: one tile per streak day, collected ones ticked, the next one highlighted. */
function Ladder({ bonus }: { bonus: wallet.DailyBonus }) {
  const { t } = useTranslation("wallet");
  const columns = Math.min(bonus.cycle.length, 7);
  return (
    <ol
      className="mt-4 grid gap-1.5"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      aria-label={t("bonus.ladder")}
    >
      {bonusLadder(bonus).map(({ day, coins, state }) => {
        const done = state === "done";
        const next = state === "next";
        return (
          <li
            key={day}
            aria-current={next ? "step" : undefined}
            className={cn(
              "flex flex-col items-center gap-1 rounded-2xl border-2 px-0.5 py-2 text-center",
              done
                ? "border-ink bg-lime text-[#17122b]"
                : next
                  ? "sticker-sm bg-sun text-[#17122b]"
                  : "border-line bg-surface-2 text-ink-soft",
            )}
          >
            <span className="text-[10px] font-black leading-none">{t("bonus.day", { day })}</span>
            {done ? (
              <span
                className="grid size-5 place-items-center"
                role="img"
                aria-label={t("bonus.collected")}
              >
                <Check className="size-5" strokeWidth={4} />
              </span>
            ) : (
              <CoinIcon className={cn("size-5 text-[11px]", !next && "opacity-60")} />
            )}
            <span className="text-xs font-black leading-none tabular-nums">{coins.toString()}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** After today's claim: what was won (when it happened here) and when the next one unlocks. As high as the button. */
function Claimed({ bonus, won }: { bonus: wallet.DailyBonus; won: bigint | null }) {
  const { t } = useTranslation("wallet");
  const queryClient = useQueryClient();
  const now = useNow(20_000);
  const next = nextBonusIn(bonus, now);
  const unlocked = bonusUnlocked(bonus, now);

  // Midnight passed with the card open: today's bonus is there to take. `now` is the tick.
  useEffect(() => {
    if (unlocked) void queryClient.invalidateQueries({ queryKey: walletKeys.dailyBonus });
  }, [unlocked, now, queryClient]);

  return (
    // Claimed here, it stands in the button's place and takes its focus.
    <div
      ref={won === null ? undefined : focusOnOpen}
      tabIndex={-1}
      className="flex min-h-14 flex-col items-center justify-center rounded-[1.75rem] border-2 border-dashed border-line px-4 py-0.5 text-center outline-none"
      role="status"
    >
      {won !== null ? (
        <p className="animate-pop-in flex items-center gap-2 leading-6 font-black">
          {t("bonus.won")}
          <Coins
            amount={won}
            signed
            className="rounded-full bg-lime pr-2.5 pl-1.5 text-[#17122b]"
          />
        </p>
      ) : (
        <p className="flex items-center gap-1.5 leading-6 font-black">
          <Check className="size-5" strokeWidth={3} />
          {t("bonus.claimed")}
        </p>
      )}
      {next && (
        <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-sm font-bold text-ink-soft">
          {t(next.key, next.values)}
          <Coins amount={bonus.nextCoins} signed size="sm" />
        </p>
      )}
    </div>
  );
}
