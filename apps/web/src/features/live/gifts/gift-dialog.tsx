import { create } from "@bufbuild/protobuf";
import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { live } from "@tokuly/api";
import {
  exactCoins,
  GIFT_RANGE,
  type GiftAttempt,
  giftAttempt,
  giftCoins,
  giftMessage,
  giftRefused,
  newIdempotencyKey,
  repeatsGift,
  sameGift,
  tierFor,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { unreadBecause } from "@tokuly/core/query";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Coins } from "#/components/ui/coins";
import { Dialog } from "#/components/ui/dialog";
import { TextArea, TextField } from "#/components/ui/field";
import { FormError, useAppForm } from "#/components/ui/form";
import { NotRead } from "#/components/ui/not-read";
import { useBalance } from "#/features/wallet";
import { cn } from "#/lib/cn";
import { errorMessage, useErrorWords } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { giftClient, liveKeys, useGiftTiers } from "../api";
import { GiftBubble } from "../chat/chat-line";
import { tierStyle } from "../model";
import { formatCount } from "../parts";
import { addOwnMessage } from "../room";
import { keepPendingGift, readPendingGift, settlePendingGift } from "./pending-gift";

const newGiftKey = () => newIdempotencyKey(() => crypto.randomUUID());

/**
 * Sends a gift (super chat): pick an amount, see which of the twelve colours
 * it lands in and how long a message it may carry, look at the preview,
 * confirm, spend. Someone who is short of coins is sent to the wallet.
 */
export function GiftDialog({
  stream,
  open,
  onOpenChange,
}: {
  stream: live.Stream;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("live");
  const errorWords = useErrorWords();
  const queryClient = useQueryClient();
  const me = useMe();
  // Unread is quiet: the dialog sends a gift without the shades of its amounts.
  const tiersQuery = useGiftTiers();
  const balance = useBalance();
  const [confirming, setConfirming] = useState(false);
  const formId = useId();
  const form = useAppForm({
    defaultValues: { amount: "100", message: "" },
    // Sending the form asks once more; the gift itself goes with that answer (`send`).
    onSubmit: () => setConfirming(true),
  });
  const { amount: amountText, message } = useStore(form.store, (state) => state.values);
  const userId = me?.user?.id ?? "";
  const streamId = stream.summary?.id ?? "";
  /**
   * The gift that was sent and that the server has not answered with, if any:
   * confirming exactly that gift again repeats it under its key, whatever
   * error came back, so nothing is paid twice (`giftAttempt`). Another amount
   * or message is a new gift.
   */
  const [last, setLast] = useState<GiftAttempt | null>(null);
  /**
   * It may have been paid: no answer came, or the server failed. Then it also
   * outlives closing the dialog and loading the page anew (`pending-gift.ts`).
   */
  const [unanswered, setUnanswered] = useState(false);
  /** A press that is on its way: a second click in the same frame sends nothing. */
  const inFlight = useRef(false);

  // An unanswered gift on this stream comes back as it was, ready to be confirmed again.
  useEffect(() => {
    if (!open || !userId || !streamId) return;
    const pending = readPendingGift(userId, streamId);
    if (!pending) return;
    setLast(pending);
    setUnanswered(true);
    form.setFieldValue("amount", String(pending.coins));
    form.setFieldValue("message", pending.message);
    setConfirming(true);
  }, [open, userId, streamId, form]);

  const tiers = tiersQuery.data?.tiers ?? [];
  const range = tiersQuery.data ?? GIFT_RANGE;
  const amountRange = t("gift.amountRange", {
    min: exactCoins(range.minCoins, i18n.language),
    max: exactCoins(range.maxCoins, i18n.language),
  });
  const coins = giftCoins(amountText, range);
  const inRange = coins !== null;
  const tier = inRange ? tierFor(tiers, coins) : undefined;
  const { text, length, max: maxLength, tooLong } = giftMessage(message, tier);
  const short = inRange && balance.coins !== undefined && balance.coins < coins;
  const channelName = nameOf({ channel: stream.summary?.channel });
  const asked = { streamId, coins: coins ?? 0n, message: text };

  const back = () => setConfirming(false);
  const send = useMutation({
    mutationFn: async (attempt: GiftAttempt) => ({
      attempt,
      response: await giftClient().sendGift({
        streamId: attempt.streamId,
        coins: attempt.coins,
        message: attempt.message,
        idempotencyKey: attempt.key,
      }),
    }),
    onMutate: (attempt) => {
      // Written down before it goes out: the answer may never come.
      keepPendingGift(userId, attempt);
      setLast(attempt);
      setUnanswered(true);
    },
    onSuccess: ({ attempt, response }) => {
      if (response.message) addOwnMessage(queryClient, response.message);
      void balance.refresh();
      void queryClient.invalidateQueries({ queryKey: liveKeys.gifts });
      void queryClient.invalidateQueries({
        queryKey: liveKeys.supporters(attempt.streamId),
      });
      // Never claim a gift that was not the one sent: an earlier attempt can come back instead.
      if (response.gift && !sameGift(attempt, response.gift))
        say(LIVE_ANSWERS, "gift.otherSent", {
          count: Number(response.gift.coins),
          coins: exactCoins(response.gift.coins, i18n.language),
          name: channelName,
        });
      else say(LIVE_ANSWERS, "gift.sent", { name: channelName });
      settlePendingGift(userId, attempt);
      setLast(null);
      setUnanswered(false);
      setConfirming(false);
      form.setFieldValue("message", "");
      onOpenChange(false);
    },
    onError: (error, attempt) => {
      toast.error(errorMessage(error, { namespace: "live" }));
      void balance.refresh();
      if (!giftRefused(error)) return;
      settlePendingGift(userId, attempt);
      setUnanswered(false);
      setConfirming(false);
    },
  });

  const preview = create(live.ChatMessageSchema, {
    kind: live.ChatMessageKind.GIFT,
    author: { user: me?.user },
    text,
    gift: { coins: coins ?? 0n, tier: tier?.level ?? 0 },
  });

  return (
    <form.AppForm>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (send.isPending) return;
          if (!next) back();
          onOpenChange(next);
        }}
        title={confirming ? t("gift.confirmTitle") : t("gift.title", { name: channelName })}
        description={confirming ? t("gift.confirmLead") : t("gift.lead")}
        footer={
          confirming ? (
            <>
              <Button variant="ghost" onClick={back} disabled={send.isPending}>
                {t("gift.back")}
              </Button>
              <Button
                loading={send.isPending}
                onClick={() => {
                  if (inFlight.current) return;
                  inFlight.current = true;
                  send.mutate(giftAttempt(last, asked, newGiftKey), {
                    onSettled: () => {
                      inFlight.current = false;
                    },
                  });
                }}
              >
                {t("gift.confirm", {
                  count: Number(coins ?? 0n),
                  coins: exactCoins(coins ?? 0n, i18n.language),
                })}
              </Button>
            </>
          ) : short ? (
            <Link
              to="/wallet/buy"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-lime px-5 text-[15px] font-bold text-[#17122b]"
            >
              {t("gift.buyCoins")}
            </Link>
          ) : (
            <form.SubmitButton form={formId} disabled={!inRange || !tier || tooLong}>
              {t("gift.next")}
            </form.SubmitButton>
          )
        }
      >
        <div className="flex flex-col gap-4">
          {!confirming && (
            <form.Form id={formId} className="flex flex-col gap-4">
              {unreadBecause(balance.read) === "failed" ? (
                <NotRead compact query={balance.read} />
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-2.5">
                  <span className="text-sm font-bold text-ink-soft">{t("gift.balance")}</span>
                  {balance.coins === undefined ? (
                    <span className="text-sm text-ink-faint">…</span>
                  ) : (
                    <span data-testid="gift-balance" data-coins={String(balance.coins)}>
                      <Coins amount={balance.coins} />
                    </span>
                  )}
                </div>
              )}
              <fieldset>
                <legend className="mb-2 px-1 text-sm font-bold text-ink-soft">
                  {t("gift.tiers")}
                </legend>
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {tiers.map((option) => (
                    <button
                      key={option.level}
                      type="button"
                      aria-pressed={tier?.level === option.level}
                      aria-label={t("gift.tierLabel", {
                        count: Number(option.minCoins),
                        level: option.level,
                        coins: formatCount(option.minCoins, i18n.language),
                      })}
                      onClick={() => form.setFieldValue("amount", String(option.minCoins))}
                      style={tierStyle(option)}
                      className={cn(
                        "h-10 rounded-xl border-2 text-xs font-black tabular-nums",
                        tier?.level === option.level
                          ? "border-ink shadow-pop-sm"
                          : "border-transparent opacity-80 hover:opacity-100",
                      )}
                    >
                      {formatCount(option.minCoins, i18n.language)}
                    </button>
                  ))}
                </div>
              </fieldset>
              <form.AppField
                name="amount"
                validators={{
                  onChange: ({ value }) =>
                    giftCoins(value, range) === null ? amountRange : undefined,
                }}
              >
                {(field) => (
                  <TextField
                    name={field.name}
                    label={t("gift.amount")}
                    inputMode="numeric"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    error={
                      amountText && !inRange ? amountRange : short ? t("gift.short") : undefined
                    }
                  />
                )}
              </form.AppField>
              {maxLength > 0 ? (
                <form.AppField name="message">
                  {(field) => (
                    <TextArea
                      name={field.name}
                      value={field.state.value}
                      onChange={(event) => field.handleChange(event.target.value)}
                      onBlur={field.handleBlur}
                      label={t("gift.message")}
                      error={tooLong ? errorWords.reason("GIFT_MESSAGE_TOO_LONG") : undefined}
                      hint={t("gift.messageHint", { count: length, max: maxLength })}
                    />
                  )}
                </form.AppField>
              ) : (
                inRange && <p className="px-1 text-sm text-ink-soft">{t("gift.noMessage")}</p>
              )}
            </form.Form>
          )}
          {inRange && tier && (
            <div>
              <p className="mb-2 px-1 text-sm font-bold text-ink-soft">{t("gift.preview")}</p>
              <GiftBubble message={preview} tiers={tiers} />
              {tier.highlightSeconds > 0 && (
                <p className="mt-2 px-1 text-xs text-ink-faint">
                  {t("gift.highlightFor", { count: Math.round(tier.highlightSeconds / 60) || 1 })}
                </p>
              )}
            </div>
          )}
          <FormError
            error={
              confirming && unanswered && repeatsGift(last, asked) && !send.isPending
                ? t("gift.retryHint")
                : undefined
            }
          />
        </div>
      </Dialog>
    </form.AppForm>
  );
}
