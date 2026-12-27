import { useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { dropGiftTermsQuery, giftAmounts, giftFor, giftLine } from "@tokuly/core/drops";
import { formatCoins } from "@tokuly/core/wallet";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { Skeleton } from "#/components/page";
import { useBalance } from "#/features/wallet/data";
import { coinText } from "#/features/wallet/parts";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { dropClient } from "../data";

/** What the form may put in a drop, and whether there are coins for what is chosen. */
export function useGiftChoice(coins: number) {
  const terms = useQuery(dropGiftTermsQuery(dropClient)).data;
  const balance = useBalance().data?.coins;
  return { terms, balance, short: balance !== undefined && balance < BigInt(coins) };
}

/** Coins for the first who come, as the web's form: how many, among how many, and what becomes of them. */
export function GiftFields({
  coins,
  shares,
  onCoins,
  onShares,
  onBuy,
}: {
  coins: number;
  shares: number;
  onCoins(coins: number): void;
  onShares(shares: number): void;
  /** Leaves the form for where coins are bought. */
  onBuy(): void;
}) {
  const { t } = useTranslation("map");
  const { terms, balance, short } = useGiftChoice(coins);
  const amounts = terms && giftAmounts(terms);
  // A server without gifts in drops has nothing to ask.
  if (amounts?.length === 0) return null;
  const words = (amount: number) =>
    amount === 0
      ? t("drops.gift.none")
      : t("drops.gift.coins", { coins: formatCoins(BigInt(amount)) });
  return (
    <View testID="drop-gift" className="gap-2">
      <View className="flex-row items-center justify-between gap-2 px-1">
        <Text className="text-sm font-bold text-ink">🎁 {t("drops.gift.label")}</Text>
        <Text testID="drop-gift-balance" className="text-xs font-bold text-ink-soft">
          {t("drops.gift.balance")} {balance === undefined ? "…" : coinText(balance)}
        </Text>
      </View>
      {amounts ? (
        <ChoiceChips
          testID="drop-gift-coins"
          label={t("drops.gift.label")}
          value={coins}
          onChange={onCoins}
          options={[0, ...amounts].map((value) => ({ value, label: words(value) }))}
        />
      ) : (
        <Skeleton className="h-24" />
      )}
      {terms && coins > 0 && (
        <>
          <ChoiceChips
            testID="drop-gift-shares"
            label={t("drops.gift.whose")}
            value={shares}
            onChange={onShares}
            options={terms.shares.map((value) => {
              const { key, ...count } = giftFor(value);
              return { value, label: t(key, count) };
            })}
          />
          {/* As high whichever of the two is in it: coins that arrive meanwhile move nothing below. */}
          <View className="min-h-11 px-1">
            {short ? (
              <View className="flex-row flex-wrap items-center gap-x-3">
                <Text accessibilityRole="alert" className="text-xs font-bold text-danger">
                  {t("drops.gift.short")}
                </Text>
                <Pressable
                  testID="drop-gift-buy"
                  accessibilityRole="link"
                  onPress={onBuy}
                  className="min-h-11 justify-center active:opacity-70"
                >
                  <Text className="text-xs font-black text-brand underline">
                    {t("drops.gift.buy")}
                  </Text>
                </Pressable>
              </View>
            ) : (
              <Text className="text-xs leading-5 text-ink-soft">
                {terms.platformFeePercent > 0
                  ? t("drops.gift.terms", { fee: terms.platformFeePercent })
                  : t("drops.gift.termsFree")}
              </Text>
            )}
          </View>
        </>
      )}
    </View>
  );
}

/** The gift in somebody else's drop: that there is one, what was found, or that it is gone. */
export function GiftNote({ drop }: { drop: geo.Drop }) {
  const { t } = useTranslation("map");
  const line = giftLine(drop);
  if (!line) return null;
  if (line.key !== "map:drops.gift.yours")
    return (
      <View testID="drop-gift-note" className="w-full rounded-2xl bg-surface-2 px-4 py-2">
        <Text className="text-center text-sm font-bold text-ink">🎁 {t(line.key)}</Text>
      </View>
    );
  return (
    <Pressable
      testID="drop-gift-note"
      accessibilityRole="link"
      onPress={() => router.push("/wallet")}
      className="w-full items-center rounded-2xl border-2 border-ink bg-sun px-4 py-3 active:opacity-80"
    >
      <Text className="text-center text-base font-black" style={{ color: INK_ON_BRIGHT }}>
        🎉 {t(line.key, { coins: formatCoins(line.coins) })}
      </Text>
      <Text className="text-xs font-bold underline" style={{ color: INK_ON_BRIGHT }}>
        {t("drops.gift.yoursIn")}
      </Text>
    </Pressable>
  );
}

/** The gift in one's own drop: how much, for whom, and what became of it. */
export function OwnGift({ gift }: { gift: geo.DropGift }) {
  const { t } = useTranslation("map");
  const { key, ...count } = giftFor(gift.shares);
  return (
    <View testID="drop-gift-own" className="rounded-2xl bg-surface-2 px-4 py-3">
      <Text className="text-sm font-black text-ink">
        🎁 {t("drops.gift.mine", { coins: formatCoins(gift.coins) })}
      </Text>
      <Text className="text-xs font-bold text-ink-soft">
        {t(key, count)}・
        {gift.state === geo.DropGiftState.RETURNED
          ? t("drops.gift.returned")
          : t("drops.gift.foundBy", { found: gift.sharesFound, shares: gift.shares })}
      </Text>
    </View>
  );
}
