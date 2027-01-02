import { create } from "@bufbuild/protobuf";
import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import {
  exactCoins,
  GIFT_RANGE,
  type GiftAttempt,
  giftAttempt,
  giftCoins,
  giftMessage,
  giftRefused,
  liveKeys,
  newIdempotencyKey,
  repeatsGift,
  sameGift,
  tierFor,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { unreadBecause } from "@tokuly/core/query";
import { walletKeys } from "@tokuly/core/wallet";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { useAppForm } from "#/components/form";
import { useNameOf } from "#/components/identity";
import { NotRead } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { currentAccount, isActive } from "#/features/session/account";
import { useMe } from "#/features/session/store";
import { errorMessage, reasonText } from "#/lib/errors";
import { say } from "#/lib/say";
import { GiftBubble, tierColors } from "./chat-line";
import { useCoins, useGiftTiers } from "./data";
import { keepPendingGift, readPendingGift, settlePendingGift } from "./pending-gift";
import { liveChats } from "./room";

const newGiftKey = () => newIdempotencyKey(randomUUID);

/**
 * Sends a gift (super chat): pick an amount, see which of the twelve colours
 * it lands in and how long a message it may carry, look at the preview,
 * confirm, spend. Someone short of coins is sent to the wallet (on the web).
 *
 * Coins move, so a gift keeps its idempotency key until the server answers
 * with it: confirmed again, whatever error came back, it is repeated under
 * that key and nothing is paid twice (`giftAttempt`). One that may have been
 * paid (no answer came, or the server failed) also outlives closing the sheet
 * and starting the app anew (`pending-gift.ts` keeps it for its account).
 * Only another amount or message is another gift. A gift is sent
 * as the account that confirmed it, with its API, or not at all.
 */
export function GiftSheet({
  stream,
  visible,
  onClose,
}: {
  stream: live.Stream;
  visible: boolean;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const me = useMe();
  // Unread is quiet: the sheet sends a gift without the shades of its amounts.
  const tiersQuery = useGiftTiers();
  const balance = useCoins();
  const [confirming, setConfirming] = useState(false);
  const form = useAppForm({
    defaultValues: { amount: "100", message: "" },
    // Sending the form asks once more; the gift itself goes with that answer (`send`).
    onSubmit: () => setConfirming(true),
  });
  const { amount: amountText, message } = useStore(form.store, (state) => state.values);
  const [sending, setSending] = useState(false);
  /** A send is on its way: a second press before the button shows it must not start another. */
  const busy = useRef(false);
  /** The gift that was sent and that the server has not answered with, if any (see above). */
  const [last, setLast] = useState<GiftAttempt | null>(null);
  /** It may have been paid. */
  const [unanswered, setUnanswered] = useState(false);

  const tiers = tiersQuery.data?.tiers ?? [];
  const range = tiersQuery.data ?? GIFT_RANGE;
  const coins = giftCoins(amountText, range);
  const inRange = coins !== null;
  const tier = inRange ? tierFor(tiers, coins) : undefined;
  const { text, length, max: maxLength, tooLong } = giftMessage(message, tier);
  const short = inRange && balance.data !== undefined && balance.data < coins;
  const streamId = stream.summary?.id ?? "";
  const channelName = nameOf({ channel: stream.summary?.channel });
  /** Confirming now would repeat a gift that may have been paid. */
  const repeating =
    unanswered && repeatsGift(last, { streamId, coins: coins ?? 0n, message: text });
  const userId = me?.user?.id;

  // A gift left unanswered when the sheet (or the app) was last closed comes back to be finished.
  useEffect(() => {
    if (!userId || !streamId) return;
    let closed = false;
    void readPendingGift(userId, streamId).then((pending) => {
      if (closed || !pending) return;
      setLast(pending);
      setUnanswered(true);
      form.setFieldValue("amount", String(pending.coins));
      form.setFieldValue("message", pending.message);
      setConfirming(true);
    });
    return () => {
      closed = true;
    };
  }, [userId, streamId, form]);
  // Amounts that are decided or paid are exact; the tier chips may be compact.
  const exact = (value: bigint) => exactCoins(value, i18n.language);
  const amountRange = t("gift.amountRange", {
    min: exact(range.minCoins),
    max: exact(range.maxCoins),
  });
  const compact = (value: bigint) => compactCount(Number(value), i18n.language);

  const back = () => setConfirming(false);
  const close = () => {
    if (sending) return;
    back();
    onClose();
  };

  const send = async () => {
    const account = currentAccount();
    if (coins === null || !account || busy.current) return;
    busy.current = true;
    const attempt = giftAttempt(last, { streamId, coins, message: text }, newGiftKey);
    const client = account.api.service(live.LiveGiftService);
    setLast(attempt);
    setUnanswered(true);
    setSending(true);
    try {
      await keepPendingGift(account.userId, attempt);
      if (!isActive(account)) return;
      const response = await client.sendGift({
        streamId,
        coins: attempt.coins,
        message: attempt.message,
        idempotencyKey: attempt.key,
      });
      await settlePendingGift(account.userId, attempt);
      // Paid by an account that left meanwhile: nothing of it is said to the next one.
      if (!isActive(account)) return;
      if (response.message) liveChats.addOwn(queryClient, response.message);
      void queryClient.invalidateQueries({ queryKey: walletKeys.balance });
      void queryClient.invalidateQueries({ queryKey: liveKeys.gifts });
      void queryClient.invalidateQueries({ queryKey: liveKeys.supporters(streamId) });
      // Never claim a gift that was not the one sent: an earlier attempt can come back instead.
      say(
        LIVE_ANSWERS,
        response.gift && !sameGift(attempt, response.gift) ? "gift.otherSent" : "gift.sent",
        {
          count: Number(response.gift?.coins ?? 0n),
          coins: exact(response.gift?.coins ?? 0n),
          name: channelName,
        },
      );
      setLast(null);
      setUnanswered(false);
      setConfirming(false);
      form.setFieldValue("message", "");
      onClose();
    } catch (error) {
      if (isActive(account)) toast.error(errorMessage(error, { namespace: "live" }));
      void queryClient.invalidateQueries({ queryKey: walletKeys.balance });
      if (giftRefused(error)) {
        await settlePendingGift(account.userId, attempt);
        setUnanswered(false);
        setConfirming(false);
      }
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  const preview = create(live.ChatMessageSchema, {
    kind: live.ChatMessageKind.GIFT,
    author: { user: me?.user },
    text,
    gift: { coins: coins ?? 0n, tier: tier?.level ?? 0 },
  });

  return (
    <Sheet visible={visible} onClose={close} testID="gift-sheet">
      <View className="max-h-[560px] flex-shrink">
        <FormScrollView
          contentContainerClassName="gap-4 px-4 pt-4"
          footer={
            <View className="flex-row justify-end gap-2 pb-2">
              {confirming ? (
                <>
                  <Button variant="ghost" onPress={back} disabled={sending}>
                    {t("gift.back")}
                  </Button>
                  <Button testID="gift-confirm" loading={sending} onPress={() => void send()}>
                    {t("gift.confirm", { count: Number(coins ?? 0n), coins: exact(coins ?? 0n) })}
                  </Button>
                </>
              ) : short ? (
                <Button
                  testID="gift-buy"
                  variant="lime"
                  onPress={() => {
                    close();
                    router.push("/wallet/buy");
                  }}
                >
                  {t("gift.buyCoins")}
                </Button>
              ) : (
                <form.AppForm>
                  <form.SubmitButton testID="gift-next" disabled={!inRange || !tier || tooLong}>
                    {t("gift.next")}
                  </form.SubmitButton>
                </form.AppForm>
              )}
            </View>
          }
        >
          <View className="gap-1">
            <Text className="text-lg font-black text-ink">
              {confirming ? t("gift.confirmTitle") : t("gift.title", { name: channelName })}
            </Text>
            <Text className="text-sm text-ink-soft">
              {confirming ? t("gift.confirmLead") : t("gift.lead")}
            </Text>
          </View>
          {confirming && repeating && !sending && (
            <Text
              accessibilityRole="alert"
              className="rounded-2xl bg-sun px-4 py-3 text-sm font-bold text-[#17122b]"
            >
              {t("gift.retryHint")}
            </Text>
          )}
          {!confirming && (
            <>
              {unreadBecause(balance) === "failed" ? (
                <NotRead compact query={balance} />
              ) : (
                <View className="flex-row items-center justify-between rounded-2xl bg-surface-2 px-4 py-2.5">
                  <Text className="text-sm font-bold text-ink-soft">{t("gift.balance")}</Text>
                  <Text testID="gift-balance" className="font-black text-ink">
                    {balance.data === undefined ? "…" : `🪙 ${exact(balance.data)}`}
                  </Text>
                </View>
              )}
              <Field label={t("gift.tiers")}>
                <View className="flex-row flex-wrap gap-1.5">
                  {tiers.map((option) => {
                    const look = tierColors(option);
                    const selected = tier?.level === option.level;
                    return (
                      <Pressable
                        key={option.level}
                        testID={`gift-tier-${option.level}`}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={t("gift.tierLabel", {
                          count: Number(option.minCoins),
                          level: option.level,
                          coins: exact(option.minCoins),
                        })}
                        onPress={() => form.setFieldValue("amount", String(option.minCoins))}
                        className={`h-10 w-[23%] items-center justify-center rounded-xl border-2 ${selected ? "border-ink" : "border-transparent"}`}
                        style={look.surface}
                      >
                        <Text className="text-xs font-black" style={{ color: look.text }}>
                          {compact(option.minCoins)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </Field>
              <form.AppField
                name="amount"
                validators={{
                  onChange: ({ value }) =>
                    giftCoins(value, range) === null ? amountRange : undefined,
                }}
              >
                {(field) => (
                  <field.Control>
                    {(value: string, change) => (
                      <TextField
                        kind="whole"
                        testID="gift-amount"
                        label={t("gift.amount")}
                        value={value}
                        onChangeText={change}
                        error={
                          value && !inRange ? amountRange : short ? t("gift.short") : undefined
                        }
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
              {maxLength > 0 ? (
                <form.AppField name="message">
                  {(field) => (
                    <TextField
                      testID="gift-message"
                      value={field.state.value}
                      onChangeText={field.handleChange}
                      onBlur={field.handleBlur}
                      error={tooLong ? reasonText("GIFT_MESSAGE_TOO_LONG") : undefined}
                      label={t("gift.message")}
                      hint={t("gift.messageHint", { count: length, max: maxLength })}
                      multiline
                    />
                  )}
                </form.AppField>
              ) : (
                inRange && <Text className="px-1 text-sm text-ink-soft">{t("gift.noMessage")}</Text>
              )}
            </>
          )}
          {inRange && tier && (
            <Field label={t("gift.preview")}>
              <GiftBubble message={preview} tiers={tiers} />
              {tier.highlightSeconds > 0 && (
                <Text className="px-1 text-xs text-ink-faint">
                  {t("gift.highlightFor", { count: Math.round(tier.highlightSeconds / 60) || 1 })}
                </Text>
              )}
            </Field>
          )}
        </FormScrollView>
      </View>
    </Sheet>
  );
}
