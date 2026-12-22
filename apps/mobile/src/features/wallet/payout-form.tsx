import { useMutation, useQueryClient } from "@tanstack/react-query";
import { wallet } from "@tokuly/api";
import {
  formatCoins,
  formatMoney,
  PAYOUT_FIELDS,
  PAYOUT_METHOD_NAMES,
  PAYOUT_METHODS,
  PAYOUT_TEXT_MAX,
  type PayoutMethodName,
  parseCoins,
  payoutAmountRule,
  payoutAnswered,
  payoutDestinationRule,
  payoutMoney,
  payoutNoteRule,
  walletKeys,
} from "@tokuly/core/wallet";
import { randomUUID } from "expo-crypto";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import * as v from "valibot";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { Sheet } from "#/components/sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { refusal, ruleProblem } from "#/lib/field-error";
import { asAccount } from "./data";

type PayoutField = (typeof PAYOUT_FIELDS)[keyof typeof PAYOUT_FIELDS];

/**
 * Asking for a payout, in a sheet: how much, how and where to. Amounts are checked against the
 * server's minimum and what is available as they are typed; the server has the last word. The
 * sheet is one attempt: a request sent again after a lost answer is the same request.
 */
export function PayoutForm({
  available,
  terms,
  onClose,
}: {
  available: bigint;
  terms: wallet.PayoutTerms;
  onClose(): void;
}) {
  const { t, i18n } = useTranslation("wallet");
  const queryClient = useQueryClient();
  const [idempotencyKey] = useState(randomUUID);
  const [amount, setAmount] = useState(available.toString());
  const [method, setMethod] = useState<PayoutMethodName>("bank");
  const [destination, setDestination] = useState("");
  const [note, setNote] = useState("");
  /** What the server said no to; about no field, it stands above the button (a toast is drawn under a sheet). */
  const [refused, setRefused] = useState<{ field?: PayoutField; message: string }>();

  const checked = v.safeParse(payoutAmountRule(available, terms.minCoins), amount);
  const amountReason = checked.success ? undefined : checked.issues[0].message;
  // The wallet's own words for what is wrong with an amount, with the numbers in them.
  const amountProblem =
    amountReason &&
    (amountReason === "PAYOUT_BELOW_MINIMUM"
      ? t("payout.form.belowMinimum", { coins: formatCoins(terms.minCoins) })
      : amountReason === "INSUFFICIENT_EARNINGS"
        ? t("payout.form.aboveAvailable", { coins: formatCoins(available) })
        : t("payout.form.amountInvalid"));
  const destinationProblem = ruleProblem(payoutDestinationRule, destination, "wallet");
  const noteProblem = ruleProblem(payoutNoteRule, note, "wallet");
  const refusedAt = (field: PayoutField) =>
    refused?.field === field ? refused.message : undefined;
  const coins = amountProblem ? 0n : (parseCoins(amount) ?? 0n);

  const send = useMutation({
    mutationFn: () =>
      asAccount((account) =>
        account.api.service(wallet.EarningsService).requestPayout({
          coins,
          method: PAYOUT_METHODS[method],
          destination: destination.trim(),
          note: note.trim(),
          idempotencyKey,
        }),
      ),
    onMutate: () => setRefused(undefined),
    onSuccess: (answer) => {
      onClose();
      if (!answer) return;
      payoutAnswered(queryClient, answer);
      toast.success(t("payout.toast.requested"));
    },
    onError: (error) => {
      setRefused(refusal(error, PAYOUT_FIELDS, "wallet"));
      // The answer may have been lost after the request went through: show what the server has.
      void queryClient.invalidateQueries({ queryKey: walletKeys.payouts });
      void queryClient.invalidateQueries({ queryKey: walletKeys.earnings });
    },
  });
  const typed = (field: PayoutField, set: (text: string) => void) => (text: string) => {
    if (refused?.field === field) setRefused(undefined);
    set(text);
  };

  return (
    <Sheet visible onClose={onClose} dismissible={!send.isPending} testID="payout-form">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        <View className="gap-1">
          <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
            {t("payout.form.title")}
          </Text>
          <Text className="text-center text-sm text-ink-soft">{t("payout.form.lead")}</Text>
        </View>
        <View className="gap-2">
          <TextField
            testID="payout-amount"
            label={t("payout.form.amount")}
            value={amount}
            onChangeText={typed("amount", setAmount)}
            keyboardType="number-pad"
            maxLength={12}
            hint={t("payout.form.amountHint", {
              available: formatCoins(available),
              minimum: formatCoins(terms.minCoins),
            })}
            error={amountProblem || refusedAt("amount")}
          />
          <View className="self-start">
            <Button
              testID="payout-all"
              size="sm"
              variant="secondary"
              onPress={() => typed("amount", setAmount)(available.toString())}
            >
              {t("payout.form.all")}
            </Button>
          </View>
        </View>
        <View className="flex-row items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <Text className="text-sm font-bold text-ink-soft">{t("payout.form.youGet")}</Text>
          <Text testID="payout-money" className="text-xl font-black text-ink">
            {formatMoney(payoutMoney(coins, terms.minorPer100Coins), terms.currency, i18n.language)}
          </Text>
        </View>
        <Field label={t("payout.form.method")}>
          <ChoiceChips
            testID="payout-method"
            label={t("payout.form.method")}
            value={method}
            onChange={setMethod}
            options={PAYOUT_METHOD_NAMES.map((value) => ({
              value,
              label: t(`payout.method.${value}`),
            }))}
          />
        </Field>
        <TextField
          testID="payout-destination"
          label={t("payout.form.destination")}
          placeholder={t(`payout.form.destinationPlaceholder.${method}`)}
          value={destination}
          onChangeText={typed("destination", setDestination)}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={PAYOUT_TEXT_MAX}
          hint={t("payout.form.destinationHint")}
          error={(destination && destinationProblem) || refusedAt("destination")}
        />
        <TextField
          testID="payout-note"
          label={t("payout.form.note")}
          placeholder={t("payout.form.notePlaceholder")}
          value={note}
          onChangeText={typed("note", setNote)}
          multiline
          maxLength={PAYOUT_TEXT_MAX}
          error={noteProblem ?? refusedAt("note")}
        />
        {refused && !refused.field && (
          <Text
            testID="payout-refused"
            accessibilityLiveRegion="polite"
            className="text-center text-sm font-bold text-danger"
          >
            {refused.message}
          </Text>
        )}
        <Button
          testID="payout-send"
          block
          disabled={Boolean(amountProblem || destinationProblem || noteProblem)}
          loading={send.isPending}
          onPress={() => send.mutate()}
        >
          {t("payout.form.submit")}
        </Button>
      </ScrollView>
    </Sheet>
  );
}
