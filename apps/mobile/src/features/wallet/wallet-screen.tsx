import { wallet } from "@tokuly/api";
import { compactNumber } from "@tokuly/core/format";
import { bonusLadder, bonusUnlocked, nextBonusIn, RECENT_ENTRIES } from "@tokuly/core/wallet";
import { router } from "expo-router";
import {
  Check,
  Flame,
  Gift,
  History,
  PiggyBank,
  ReceiptText,
  ShoppingBag,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { FitText } from "#/components/fit-text";
import { useHeld } from "#/components/held";
import { NotRead, notRead, Page, Row, Section } from "#/components/page";
import { SeeAll } from "#/components/see-all";
import { SteadyText } from "#/components/steady-text";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { useNow } from "#/lib/clock";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { useClaimBonus } from "./actions";
import { useCoinBurst, useCountUp } from "./celebration";
import { useBalance, useDailyBonus, useLedger } from "./data";
import { coinText, EntryRow, EntrySheet, LimitRow } from "./parts";

/**
 * `/wallet`: the coins and earnings as the server has them, what is left of
 * the month's spending limit, today's login bonus, the ways onward and the
 * latest movements, in the web's order.
 */
export function WalletScreen() {
  const { t } = useTranslation("wallet");
  const { colors } = useTheme();
  return (
    <Page testID="wallet-screen">
      <BalanceCard />
      <LimitRow />
      <BonusCard />
      {/* The places the two buttons of the balance do not already lead to. */}
      <Section>
        <Row
          testID="wallet-purchases"
          leading={<ReceiptText size={20} color={colors.ink} />}
          title={t("home.shortcuts.purchases")}
          note={t("home.shortcuts.purchasesHint")}
          onPress={() => router.push("/wallet/purchases")}
        />
        <Row
          testID="wallet-earnings-link"
          leading={<PiggyBank size={20} color={colors.ink} />}
          title={t("home.shortcuts.earnings")}
          note={t("home.shortcuts.earningsHint")}
          onPress={() => router.push("/wallet/earnings")}
        />
      </Section>
      <Recent />
    </Page>
  );
}

/** The balance, front and centre, which rolls to what the server says it is now; and the two ways on from it. */
function BalanceCard() {
  const { t, i18n } = useTranslation(["wallet", "common"]);
  const { colors } = useTheme();
  const read = useBalance();
  // What was earned has a line of its own, for who has earned something.
  useHeld(read);
  const balance = read.data;
  const shown = useCountUp(balance?.coins);
  return (
    <View
      testID="wallet-balance-card"
      className="gap-1 rounded-card bg-brand p-5"
      style={sticker(colors)}
      accessibilityLabel={t("home.balance")}
    >
      <Text className="text-sm font-black text-on-brand">{t("home.balance")}</Text>
      {shown !== undefined ? (
        // One height, whatever is known: the page under the card stays where it is.
        <View className="min-h-[60px] justify-center">
          <FitText
            testID="wallet-coins"
            size={48}
            smallest={24}
            short={`🪙 ${compactNumber(i18n.language, shown)}`}
            className="text-5xl leading-[60px] font-black text-on-brand"
            // Its digits are equally wide: it keeps its size as it rolls.
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {coinText(shown)}
          </FitText>
        </View>
      ) : read.isLoadingError ? (
        <NotRead query={read} namespace="wallet" compact />
      ) : (
        <View className="h-[60px] justify-center">
          <Text className="text-3xl font-black text-on-brand opacity-50">🪙 …</Text>
        </View>
      )}
      {balance && balance.earnings > 0n && (
        <Pressable
          testID="wallet-earnings"
          accessibilityRole="button"
          onPress={() => router.push("/wallet/earnings")}
          className="mt-1 self-start rounded-full bg-brand-strong px-3 py-1"
        >
          <Text className="text-sm font-black text-on-brand">
            {t("home.earnings")} {coinText(balance.earnings)}
          </Text>
        </Pressable>
      )}
      <View className="mt-3 flex-row flex-wrap gap-2.5">
        <Button
          testID="wallet-buy"
          variant="lime"
          icon={<ShoppingBag size={16} color={INK_ON_BRIGHT} />}
          onPress={() => router.push("/wallet/buy")}
        >
          {t("home.buy")}
        </Button>
        <Button
          testID="wallet-history"
          variant="secondary"
          icon={<History size={16} color={colors.ink} />}
          onPress={() => router.push("/wallet/history")}
        >
          {t("home.history")}
        </Button>
      </View>
    </View>
  );
}

/**
 * The daily login bonus: the reward ladder with the streak so far and the
 * claim. "ゲット！" is shown only for coins the server says it granted.
 * Renders nothing on servers where the bonus is switched off.
 */
function BonusCard() {
  const { t } = useTranslation("wallet");
  const { colors } = useTheme();
  const read = useDailyBonus();
  useHeld(read);
  const { data: bonus, refetch } = read;
  /** Coins of the claim made on this screen just now. */
  const [won, setWon] = useState<bigint | null>(null);
  const { burst, fire } = useCoinBurst();
  const { claim, claiming } = useClaimBonus(
    (coins) => {
      setWon(coins);
      fire();
    },
    (message) => toast.error(message),
  );
  const now = useNow(20_000);
  const unlocked = bonusUnlocked(bonus, now);

  // Midnight passed with the screen open: today's bonus is there to take. `now` is the tick.
  useEffect(() => {
    if (unlocked) void refetch();
  }, [unlocked, now, refetch]);

  // The next bonus waits: what was won belongs to the day before.
  const claimable = bonus?.claimable;
  useEffect(() => {
    if (claimable) setWon(null);
  }, [claimable]);

  if (notRead(read)) return <NotRead query={read} namespace="wallet" compact />;
  if (!bonus || bonus.cycle.length === 0) return null;
  const nextIn = nextBonusIn(bonus, now);
  const claimLabel = `${t("bonus.claim")} ${coinText(bonus.nextCoins, true)}`;

  return (
    <Card testID="wallet-bonus" className="gap-4 p-4">
      <View className="flex-row items-center gap-3">
        <View
          className="h-12 w-12 items-center justify-center rounded-2xl bg-sun"
          style={sticker(colors, "sm")}
        >
          <Gift size={24} color={INK_ON_BRIGHT} />
        </View>
        <View className="flex-1">
          {/* The streak stands beside the title, in its height: it comes with the first claim and moves nothing. */}
          <View className="min-h-6 flex-row items-center justify-between gap-2">
            <Text className="shrink font-black text-ink">{t("bonus.title")}</Text>
            {bonus.streak > 0 && (
              <View className="h-6 flex-row items-center gap-1 rounded-full border-2 border-ink bg-coral px-2">
                <Flame size={13} color={INK_ON_BRIGHT} />
                <Text className="text-xs font-black" style={{ color: INK_ON_BRIGHT }}>
                  {t("bonus.streak", { count: bonus.streak })}
                </Text>
              </View>
            )}
          </View>
          <SteadyText
            others={[t("bonus.leadClaimable"), t("bonus.leadClaimed")]}
            className="text-sm text-ink-soft"
          >
            {bonus.claimable ? t("bonus.leadClaimable") : t("bonus.leadClaimed")}
          </SteadyText>
        </View>
      </View>

      <View className="flex-row gap-1" accessibilityLabel={t("bonus.ladder")}>
        {bonusLadder(bonus).map(({ day, coins, state }) => {
          const done = state === "done";
          const next = state === "next";
          return (
            <View
              key={day}
              className={`flex-1 items-center gap-1 rounded-2xl border-2 py-2 ${
                done
                  ? "border-ink bg-lime"
                  : next
                    ? "border-ink bg-sun"
                    : "border-line bg-surface-2"
              }`}
            >
              <Text
                className={`text-[10px] font-black ${done || next ? "" : "text-ink-soft"}`}
                style={done || next ? { color: INK_ON_BRIGHT } : undefined}
              >
                {t("bonus.day", { day })}
              </Text>
              <View className="h-[16px] justify-center">
                {done ? (
                  <Check size={16} color={INK_ON_BRIGHT} strokeWidth={4} />
                ) : (
                  <Text className="text-xs">🪙</Text>
                )}
              </View>
              <Text
                className={`text-xs font-black ${done || next ? "" : "text-ink-soft"}`}
                style={done || next ? { color: INK_ON_BRIGHT } : undefined}
              >
                {coins.toString()}
              </Text>
            </View>
          );
        })}
      </View>

      <View>
        {bonus.claimable ? (
          <Button
            testID="wallet-bonus-claim"
            variant="lime"
            size="lg"
            block
            loading={claiming}
            onPress={claim}
          >
            {claimLabel}
          </Button>
        ) : (
          <View
            testID="wallet-bonus-claimed"
            accessibilityRole="summary"
            // As high as the button it takes the place of.
            className="min-h-[56px] items-center justify-center rounded-full border-2 border-dashed border-line px-4 py-0.5"
          >
            <Text
              testID={won !== null ? "wallet-bonus-won" : undefined}
              className="leading-6 font-black text-ink"
            >
              {won !== null ? `${t("bonus.won")} ${coinText(won, true)}` : t("bonus.claimed")}
            </Text>
            {nextIn && (
              <Text className="text-sm text-ink-soft">
                {`${t(nextIn.key, nextIn.values)} ${coinText(bonus.nextCoins, true)}`}
              </Text>
            )}
          </View>
        )}
        {burst}
      </View>

      <Text className="text-center text-xs font-bold text-ink-faint">
        {t("bonus.record", { longest: bonus.longestStreak, total: bonus.totalClaims })}
      </Text>
    </Card>
  );
}

/** The latest movements; they share their data with the history screen. */
function Recent() {
  const { t } = useTranslation("wallet");
  const ledger = useLedger(wallet.LedgerAccount.UNSPECIFIED);
  useHeld(ledger);
  const { entries } = ledger;
  const [open, setOpen] = useState<wallet.LedgerEntry | null>(null);
  return (
    <Section
      title={t("home.recent")}
      action={entries.length > 0 && <SeeAll testID="wallet-recent-all" href="/wallet/history" />}
    >
      {notRead(ledger) ? (
        <NotRead query={ledger} compact />
      ) : entries.length === 0 ? (
        <Nothing of="coins" />
      ) : (
        entries
          .slice(0, RECENT_ENTRIES)
          .map((entry) => (
            <EntryRow key={entry.id} entry={entry} when="age" onPress={() => setOpen(entry)} />
          ))
      )}
      <EntrySheet entry={open} onClose={() => setOpen(null)} />
    </Section>
  );
}
