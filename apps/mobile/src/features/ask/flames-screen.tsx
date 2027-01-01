import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ask, errorReason, wallet } from "@tokuly/api";
import { refusedBy } from "@tokuly/core/actions";
import {
  askKeys,
  flameQueries,
  flameWeek,
  hintOnOffer,
  hintShortfall,
  knownFlame,
  localized,
  rememberFlame,
} from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { unreadBecause } from "@tokuly/core/query";
import { rankingDates } from "@tokuly/core/ranking";
import { formatCoins, walletQueries } from "@tokuly/core/wallet";
import { randomUUID } from "expo-crypto";
import { router, Stack } from "expo-router";
import { Lightbulb, MoreHorizontal, ShieldBan } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card, Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { Fact, Facts, StatTile, StatTiles } from "#/components/facts";
import { FillsDown, Held } from "#/components/held";
import { LoadMore } from "#/components/load-more";
import { Notice } from "#/components/notice";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { RankingList } from "#/components/ranking";
import { SafeAreaView } from "#/components/safe-area";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { Nothing } from "#/features/create/nothing";
import { useMe } from "#/features/session/store";
import { coinsInHeader } from "#/features/wallet/balance-pill";
import { api } from "#/lib/api";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asAccount, boxClient, complimentClient } from "./data";
import { Age, showAskError } from "./parts";

const walletClient = () => api().service(wallet.WalletService);

/**
 * `/ask/flames`: もらった🔥. The compliment polls the viewer was picked in
 * (never by whom): how many, this week, the questions picked for most, the
 * friends with the most this week, and each flame with the hints bought
 * about its sender. Opening it is seeing them: the badge clears, the NEW
 * marks stay for this visit. The rules are `@tokuly/core/ask`'s, as on the
 * web.
 */
export function FlamesScreen() {
  const { t, i18n } = useTranslation("ask");
  const queryClient = useQueryClient();
  const me = useMe();
  const flames = useInfiniteQuery(flameQueries.flames(complimentClient));
  const summaryRead = useQuery(flameQueries.summary(complimentClient));
  const summary = summaryRead.data;
  const top = useQuery(flameQueries.top(complimentClient));
  const week = top.data && flameWeek(top.data);
  const list = flames.data?.pages.flatMap((page) => page.flames) ?? [];

  const unseen = summary?.unseen ?? 0;
  // Seen only once the list has been read: marked any earlier (the summary is often in the
  // cache already), the list would come back without its NEW marks.
  const listed = flames.isSuccess;
  useEffect(() => {
    if (unseen <= 0 || !listed) return;
    asAccount(() => complimentClient().markFlamesSeen({ all: true }))
      .then((answer) => {
        if (!answer) return;
        queryClient.setQueryData<ask.FlameSummary>(askKeys.flameSummary, (known) =>
          known ? { ...known, unseen: answer.unseen } : known,
        );
      })
      .catch(() => {});
  }, [unseen, listed, queryClient]);

  if (notRead(flames))
    return (
      <>
        <Stack.Screen options={coinsInHeader} />
        <NotRead query={flames} />
      </>
    );
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <Stack.Screen options={coinsInHeader} />
      <ScrollView testID="ask-flames" contentContainerClassName="gap-4 px-4 pt-4 pb-12">
        <FillsDown>
          {summaryRead.isLoadingError ? (
            <NotRead query={summaryRead} compact />
          ) : (
            <View testID="flame-summary" className="gap-3">
              <StatTiles>
                <StatTile label={t("flames.total")} before="🔥" value={summary?.total ?? 0} />
                <StatTile label={t("flames.thisWeek")} value={summary?.thisWeek ?? 0} />
              </StatTiles>
              {summaryRead.isLoading && <Held />}
              {summary && summary.topQuestions.length > 0 && (
                <Card tone="sun" className="gap-1.5 p-4">
                  <Text
                    className="text-xs font-black"
                    style={{ color: INK_ON_BRIGHT, opacity: 0.7 }}
                  >
                    {t("flames.top")}
                  </Text>
                  {summary.topQuestions.slice(0, 3).map((entry) => (
                    <View key={entry.question?.id} className="flex-row items-start gap-2">
                      <Text>{entry.question?.emoji}</Text>
                      <Text className="flex-1 text-sm font-black" style={{ color: INK_ON_BRIGHT }}>
                        {localized(entry.question?.text, i18n.language)}
                      </Text>
                      <Text
                        className="text-sm font-black"
                        style={{ color: INK_ON_BRIGHT, opacity: 0.7 }}
                      >
                        {t("flames.times", { count: entry.count })}
                      </Text>
                    </View>
                  ))}
                </Card>
              )}
            </View>
          )}

          <View className="gap-2">
            <Heading>{t("flames.ranking")}</Heading>
            <Text className="px-1 text-xs text-ink-soft">{t("flames.rankingLead")}</Text>
            <RankingList
              label={t("flames.ranking")}
              read={top}
              namespace="ask"
              entries={top.data?.entries.map(({ user, rank, count }) => ({
                user,
                rank,
                me: user?.id === me?.user?.id,
                value: `🔥${count}`,
              }))}
              dates={
                week && {
                  text: t("common:ranking.dates", rankingDates(week.from, week.to, i18n.language)),
                }
              }
              empty={<EmptyState compact emoji="🏆" title={t("flames.rankingEmpty")} />}
            />
          </View>

          <View className="gap-3">
            <Heading>{t("flames.list")}</Heading>
            {list.length === 0 ? (
              <Nothing of="flames" runs={{ praise: () => router.push("/ask/polls") }} />
            ) : (
              <>
                {list.map((flame) => (
                  <FlameRow key={flame.id} flame={flame} />
                ))}
                <LoadMore button query={flames} />
              </>
            )}
          </View>
        </FillsDown>
      </ScrollView>
    </SafeAreaView>
  );
}

/** One flame: the question, NEW until seen, the hints bought, buying the next one, blocking its sender. */
function FlameRow({ flame }: { flame: ask.Flame }) {
  const { t, i18n } = useTranslation("ask");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [buying, setBuying] = useState(false);
  const [checking, setChecking] = useState(false);
  const [menu, setMenu] = useState(false);
  const block = () =>
    void confirm({
      title: t("inbox.confirmBlock.title"),
      description: t("inbox.confirmBlock.body"),
      confirmLabel: t("inbox.confirmBlock.confirm"),
      danger: true,
      send: () =>
        asAccount(() => boxClient().blockSender({ target: { case: "flameId", value: flame.id } }))
          .then((answer) => {
            if (!answer) return;
            void queryClient.invalidateQueries({ queryKey: askKeys.blocks });
            say(ASK_ANSWERS, "inbox.toast.blocked");
          })
          .catch(refusedBy(showAskError)),
    });
  // The price confirmed is the one the server has now, not the one this list was loaded with.
  const openPurchase = async () => {
    setChecking(true);
    try {
      await queryClient.refetchQueries({ queryKey: askKeys.flames });
      setBuying(true);
    } finally {
      setChecking(false);
    }
  };
  return (
    <View
      testID="flame-row"
      className="gap-3 rounded-card bg-surface px-4 pt-3.5 pb-3"
      style={sticker(colors, "sm")}
    >
      <View className="flex-row items-start gap-3">
        <View className="size-12 items-center justify-center rounded-2xl border-2 border-ink bg-coral">
          <Text className="text-2xl">{flame.question?.emoji || "🔥"}</Text>
        </View>
        <View className="flex-1 gap-1">
          <Text className="font-black text-ink">
            {localized(flame.question?.text, i18n.language)}
          </Text>
          <View className="min-h-6 flex-row flex-wrap items-center gap-1.5">
            <Text className="text-xs font-bold text-ink-soft">{t("flames.from")}</Text>
            <Age at={flame.createdAt} />
            {/* Last, in a line of its height: it goes once it was seen, and nothing moves for that. */}
            {!flame.seen && <Chip tone="pink">{t("flames.new")}</Chip>}
          </View>
        </View>
        <Pressable
          testID="flame-more"
          accessibilityRole="button"
          accessibilityLabel={t("inbox.actions.more")}
          onPress={() => setMenu(true)}
          className="size-9 items-center justify-center rounded-full"
        >
          <MoreHorizontal size={20} color={colors["ink-soft"]} />
        </Pressable>
      </View>
      {flame.hints.length > 0 && (
        <View testID="flame-hints" className="gap-1.5">
          {flame.hints.map((hint) => (
            <Notice key={hint.kind} tone="good" icon={Lightbulb}>
              {localized(hint.text, i18n.language)}
            </Notice>
          ))}
        </View>
      )}
      <View className="flex-row items-center">
        {flame.nextHintPrice > 0n ? (
          <Button
            testID="flame-buy-hint"
            size="sm"
            variant="secondary"
            icon={<Lightbulb size={16} color={colors.ink} />}
            loading={checking}
            onPress={openPurchase}
          >
            {[t("flames.buyHint"), `🪙${formatCoins(flame.nextHintPrice)}`].join(" ")}
          </Button>
        ) : (
          <Text className="text-xs font-bold text-ink-faint">
            {flame.hints.length > 0 ? t("flames.allHints") : t("flames.noHints")}
          </Text>
        )}
      </View>
      <ActionSheet
        visible={menu}
        title={localized(flame.question?.text, i18n.language)}
        actions={[
          {
            key: "flame-block",
            label: t("flames.block"),
            icon: <ShieldBan size={20} color={colors.ink} />,
            onPress: block,
          },
        ]}
        onClose={() => setMenu(false)}
      />
      <Sheet
        visible={buying && flame.nextHintPrice > 0n}
        onClose={() => setBuying(false)}
        testID="hint-purchase"
      >
        {buying && <HintPurchase flame={flame} onClose={() => setBuying(false)} />}
      </Sheet>
    </View>
  );
}

/** Confirms a hint: its price, the balance before and after; someone short is sent to the wallet. */
function HintPurchase({ flame, onClose }: { flame: ask.Flame; onClose(): void }) {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const balance = useQuery(walletQueries.balance(walletClient, queryClient));
  // What this confirmation is for, whatever the list says since: a retried tap asks for the same hint at the same price.
  const offerOf = (shown: ask.Flame) => ({ ...hintOnOffer(shown), key: randomUUID() });
  const [{ position, price, key }, setOffer] = useState(() => offerOf(flame));
  const coins = balance.data?.coins;
  const failed = unreadBecause(balance) === "failed";
  const short = coins === undefined ? 0n : hintShortfall(coins, price);
  const buy = useMutation({
    mutationFn: () =>
      asAccount(() =>
        complimentClient().buyHint({
          flameId: flame.id,
          position,
          expectedPrice: price,
          idempotencyKey: key,
        }),
      ),
    onSuccess: (answer) => {
      if (!answer) return;
      if (answer.flame) rememberFlame(queryClient, answer.flame);
      void balance.refetch();
      // What was actually charged: nothing when this purchase had gone through already.
      say(
        ASK_ANSWERS,
        answer.coinsSpent > 0n ? "flames.purchase.boughtFor" : "flames.purchase.bought",
        { count: Number(answer.coinsSpent) },
      );
      onClose();
    },
    onError: async (error) => {
      void balance.refetch();
      if (errorReason(error) !== "PRICE_CHANGED") return showAskError(error);
      // The new price takes the old one's place, and is agreed to anew.
      await queryClient.refetchQueries({ queryKey: askKeys.flames });
      const now = knownFlame(queryClient, flame.id);
      if (now) setOffer(offerOf(now));
    },
  });

  return (
    <View className="gap-4">
      <Heading lead={t("flames.purchase.body")}>{t("flames.purchase.title")}</Heading>
      <View className="rounded-2xl bg-surface-2 px-4 py-2">
        <Facts>
          <Fact label={`💡 ${t("flames.purchase.price")}`} testID="hint-price">
            {`🪙${formatCoins(price)}`}
          </Fact>
          {!failed && (
            <>
              <Fact label={t("flames.purchase.balance")} testID="hint-balance">
                {coins === undefined ? "…" : `🪙${formatCoins(coins)}`}
              </Fact>
              <Fact label={t("flames.purchase.after")} testID="hint-after">
                {coins === undefined ? "…" : short > 0n ? "－" : `🪙${formatCoins(coins - price)}`}
              </Fact>
            </>
          )}
        </Facts>
      </View>
      {failed && <NotRead compact query={balance} />}
      <FormError testID="hint-short">
        {short > 0n
          ? t("flames.purchase.short", { count: Number(short) })
          : errorReason(buy.error) === "PRICE_CHANGED"
            ? t("errors:PRICE_CHANGED")
            : undefined}
      </FormError>
      {short > 0n ? (
        <Button
          testID="hint-to-wallet"
          block
          onPress={() => {
            onClose();
            router.push("/wallet");
          }}
        >
          {t("flames.purchase.toWallet")}
        </Button>
      ) : (
        <Button
          testID="hint-confirm"
          block
          loading={buy.isPending}
          disabled={coins === undefined}
          onPress={() => buy.mutate()}
        >
          {t("flames.purchase.confirm")}
        </Button>
      )}
    </View>
  );
}
