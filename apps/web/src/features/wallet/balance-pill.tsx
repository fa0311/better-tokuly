import { Link } from "@tanstack/react-router";
import { formatCoins } from "@tokuly/core/wallet";
import { CoinIcon, Coins } from "#/components/ui/coins";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useBalance } from "./use-balance";

/**
 * The signed-in user's coins as a small pill that opens the wallet. Meant
 * for headers of screens where coins are spent (stamp store, live gifts);
 * it stays current on its own.
 */
export function BalancePill({ className }: { className?: string }) {
  const { t } = useTranslation("wallet");
  // Unread is quiet: the pill is a way to the wallet, which says it and has the other try.
  const { coins, read } = useBalance();
  return (
    <Link
      to="/wallet"
      aria-label={
        coins === undefined
          ? t("pill.open")
          : t("pill.label", { count: Number(coins), coins: formatCoins(coins) })
      }
      className={cn(
        "pressable sticker-sm inline-flex h-9 shrink-0 items-center rounded-full bg-surface pr-3 pl-2",
        className,
      )}
    >
      {read.isLoadingError ? (
        <span className="flex w-12 items-center gap-1 text-sm font-black text-ink-soft">
          <CoinIcon className="size-4 text-[9px]" />–
        </span>
      ) : coins === undefined ? (
        <Skeleton className="h-4 w-12 rounded-full" />
      ) : (
        <Coins amount={coins} size="sm" />
      )}
    </Link>
  );
}
