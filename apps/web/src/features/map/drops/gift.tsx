import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { geo } from "@tokuly/api";
import { dropGiftTermsQuery, giftAmounts, giftFor, giftLine } from "@tokuly/core/drops";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Coins } from "#/components/ui/coins";
import { Skeleton } from "#/components/ui/page";
import { useBalance } from "#/features/wallet";
import { useTranslation } from "#/lib/use-translation";
import { dropClient } from "../data";

/** What the form may put in a drop, and whether there are coins for what is chosen. */
export function useGiftChoice(coins: number) {
  const terms = useQuery(dropGiftTermsQuery(dropClient)).data;
  const balance = useBalance().coins;
  return { terms, balance, short: balance !== undefined && balance < BigInt(coins) };
}

/** Two lines, whichever of the notes is in it: coins that arrive meanwhile move nothing below. */
const NOTE = "min-h-10 px-1 text-xs leading-relaxed";

/** Coins for the first who come: how many, among how many, and what becomes of them. */
export function GiftFields({
  coins,
  shares,
  onCoins,
  onShares,
}: {
  coins: number;
  shares: number;
  onCoins(coins: number): void;
  onShares(shares: number): void;
}) {
  const { t } = useTranslation("map");
  const { terms, balance, short } = useGiftChoice(coins);
  const amounts = terms && giftAmounts(terms);
  // A server without gifts in drops has nothing to ask.
  if (amounts?.length === 0) return null;
  const words = (amount: number) =>
    amount === 0
      ? t("drops.gift.none")
      : t("drops.gift.coins", { coins: amount.toLocaleString("en-US") });
  return (
    <section className="flex flex-col gap-2" data-testid="drop-gift">
      <p className="flex items-center justify-between gap-2 px-1 text-sm font-bold">
        <span>🎁 {t("drops.gift.label")}</span>
        <span className="flex items-center gap-1.5 text-xs text-ink-soft">
          {t("drops.gift.balance")}
          {balance === undefined ? (
            <Skeleton className="h-4 w-12" />
          ) : (
            <Coins amount={balance} size="sm" />
          )}
        </span>
      </p>
      {amounts ? (
        <ChoiceChips
          rail
          label={t("drops.gift.label")}
          value={coins}
          onChange={onCoins}
          options={[0, ...amounts].map((value) => ({ value, label: words(value) }))}
        />
      ) : (
        <Skeleton className="h-11 rounded-full" />
      )}
      {terms && coins > 0 && (
        <>
          <ChoiceChips
            rail
            label={t("drops.gift.whose")}
            value={shares}
            onChange={onShares}
            options={terms.shares.map((value) => {
              const { key, ...count } = giftFor(value);
              return { value, label: t(key, count) };
            })}
          />
          {short ? (
            <p role="alert" className={`${NOTE} font-bold text-danger`}>
              {t("drops.gift.short")}{" "}
              <Link to="/wallet/buy" className="text-brand underline underline-offset-2">
                {t("drops.gift.buy")}
              </Link>
            </p>
          ) : (
            <p className={`${NOTE} text-ink-soft`}>
              {terms.platformFeePercent > 0
                ? t("drops.gift.terms", { fee: terms.platformFeePercent })
                : t("drops.gift.termsFree")}
            </p>
          )}
        </>
      )}
    </section>
  );
}

/** The gift in somebody else's drop: that there is one, what was found, or that it is gone. */
export function GiftNote({ drop }: { drop: geo.Drop }) {
  const { t } = useTranslation("map");
  const line = giftLine(drop);
  if (!line) return null;
  const yours = line.key === "map:drops.gift.yours";
  return (
    <div
      data-testid="drop-gift-note"
      className={
        yours
          ? "rounded-2xl border-2 border-ink bg-sun px-4 py-3 text-center text-[#17122b]"
          : "rounded-2xl bg-surface-2 px-4 py-2 text-center"
      }
    >
      <p className={yours ? "text-base font-black" : "text-sm font-bold"}>
        <span aria-hidden>{yours ? "🎉 " : "🎁 "}</span>
        {line.key === "map:drops.gift.yours"
          ? t(line.key, { coins: line.coins.toLocaleString("en-US") })
          : t(line.key)}
      </p>
      {yours && (
        <Link to="/wallet" className="text-xs font-bold underline underline-offset-2">
          {t("drops.gift.yoursIn")}
        </Link>
      )}
    </div>
  );
}

/** The gift in one's own drop: how much, for whom, and what became of it. */
export function OwnGift({ gift }: { gift: geo.DropGift }) {
  const { t } = useTranslation("map");
  const { key, ...count } = giftFor(gift.shares);
  return (
    <div className="rounded-2xl bg-surface-2 px-4 py-3" data-testid="drop-gift-own">
      <p className="text-sm font-black">
        <span aria-hidden>🎁 </span>
        {t("drops.gift.mine", { coins: gift.coins.toLocaleString("en-US") })}
      </p>
      <p className="text-xs font-bold text-ink-soft">
        {t(key, count)}・
        {gift.state === geo.DropGiftState.RETURNED
          ? t("drops.gift.returned")
          : t("drops.gift.foundBy", { found: gift.sharesFound, shares: gift.shares })}
      </p>
    </div>
  );
}
