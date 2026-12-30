import { formatCoins } from "@tokuly/core/wallet";
import { cn } from "#/lib/cn";

const SIZES = {
  sm: { text: "text-sm", coin: "size-4 text-[9px]" },
  md: { text: "text-base", coin: "size-5 text-[11px]" },
  lg: { text: "text-3xl", coin: "size-8 text-base" },
} as const;

/** The coin glyph used wherever a price or balance is shown. */
export function CoinIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full border-2 border-ink bg-sun font-black leading-none text-[#17122b]",
        className,
      )}
    >
      T
    </span>
  );
}

/** The coin before a fitted number (`StatTile`, `FitNumber`), as tall as the number is written. */
export const TileCoin = () => (
  <span className="me-[0.2em] inline-block align-[-0.12em] leading-none">
    <CoinIcon className="size-[1.7em] align-top text-[0.55em]" />
  </span>
);

/** An amount of Tokuly coins (the API sends them as 64-bit integers). */
export function Coins({
  amount,
  size = "md",
  signed,
  className,
}: {
  amount: bigint | number;
  size?: keyof typeof SIZES /** Prefix gains with "+" (ledger rows). */;
  signed?: boolean;
  className?: string;
}) {
  const value = typeof amount === "bigint" ? amount : BigInt(Math.trunc(amount));
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-black tabular-nums",
        SIZES[size].text,
        className,
      )}
    >
      <CoinIcon className={SIZES[size].coin} />
      {formatCoins(value, signed)}
    </span>
  );
}
