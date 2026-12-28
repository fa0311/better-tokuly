import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { errorReason, wallet } from "@tokuly/api";
import {
  formatCoins,
  formatMoney,
  knownPayoutTerms,
  PAYOUT_FIELDS,
  PAYOUT_METHOD_NAMES,
  PAYOUT_METHODS,
  PAYOUT_TEXT_MAX,
  type PayoutAttempt,
  type PayoutMethodName,
  parseCoins,
  payoutAmountRule,
  payoutAnswered,
  payoutAttempt,
  payoutDestinationRule,
  payoutMoney,
  payoutNoteRule,
  walletKeys,
} from "@tokuly/core/wallet";
import { WALLET_ANSWERS } from "@tokuly/core/wallet/answers";
import { randomUUID } from "expo-crypto";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { reasonOf, refuseFields, SentFields, useAppForm, useSubmitting } from "#/components/form";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { say } from "#/lib/say";
import { asAccount } from "./data";

/** A request on its way, in the mutation cache of the account: one at a time, however often the button is tapped. */
const sendKey = [...walletKeys.payouts, "request"] as const;

/**
 * Asking for a payout, in a sheet: how much, how and where to. Amounts are checked against the
 * server's minimum and what is available as they are typed; the server has the last word. A
 * request sent again after a lost answer is the same request (`payoutAttempt`).
 */
export function PayoutForm({
  available,
  terms,
  open,
  onClose,
}: {
  available: bigint;
  terms: wallet.PayoutTerms;
  /** A request is in progress: this one after all (its answer was lost), or one made elsewhere. */
  open: boolean;
  onClose(): void;
}) {
  const { t, i18n } = useTranslation("wallet");
  const queryClient = useQueryClient();
  const attempt = useRef<PayoutAttempt>(undefined);
  // The rate the form shows its money at, whatever the server says since: what is sent is what was shown.
  const [rate, setRate] = useState(terms);
  /** What the server said no to; about no field, it stands above the button (a toast is drawn under a sheet). */
  const [refused, setRefused] = useState<string>();

  const send = useMutation({
    mutationKey: sendKey,
    mutationFn: (request: PayoutAttempt) =>
      asAccount((account) => account.api.service(wallet.EarningsService).requestPayout(request)),
    onMutate: () => setRefused(undefined),
    onSuccess: (answer) => {
      onClose();
      if (!answer) return;
      payoutAnswered(queryClient, answer);
      say(WALLET_ANSWERS, "payout.toast.requested");
    },
    onError: async (error) => {
      if (errorReason(error) === "PRICE_CHANGED") {
        // The money at the new rate takes the old one's place, and is agreed to anew.
        await queryClient.refetchQueries({ queryKey: walletKeys.earnings });
        setRate((shown) => knownPayoutTerms(queryClient) ?? shown);
        return;
      }
      // The answer may have been lost after the request went through: show what the server has.
      void queryClient.invalidateQueries({ queryKey: walletKeys.payouts });
      void queryClient.invalidateQueries({ queryKey: walletKeys.earnings });
    },
  });

  const amountRule = payoutAmountRule(available, terms.minCoins);
  /** The wallet's own words for what is wrong with an amount, with the numbers in them. */
  const amountProblem = (text: string) => {
    // Once a request holds the coins (the push may come before the answer), what is left says
    // nothing about this amount.
    if (open || send.isPending) return undefined;
    const reason = reasonOf(amountRule, text);
    if (reason === "PAYOUT_BELOW_MINIMUM")
      return t("payout.form.belowMinimum", {
        count: Number(terms.minCoins),
        coins: formatCoins(terms.minCoins),
      });
    if (reason === "INSUFFICIENT_EARNINGS")
      return t("payout.form.aboveAvailable", {
        count: Number(available),
        coins: formatCoins(available),
      });
    return reason && t("payout.form.amountInvalid");
  };
  const form = useAppForm({
    defaultValues: {
      amount: available.toString(),
      method: "bank" as PayoutMethodName,
      destination: "",
      note: "",
    },
    onSubmit: async ({ value, formApi }) => {
      if (queryClient.isMutating({ mutationKey: sendKey }) > 0) return;
      attempt.current = payoutAttempt(
        attempt.current,
        {
          coins: parseCoins(value.amount) ?? 0n,
          expectedPrice: payoutMoney(parseCoins(value.amount) ?? 0n, rate.minorPer100Coins),
          expectedCurrency: rate.currency,
          method: PAYOUT_METHODS[value.method],
          destination: value.destination.trim(),
          note: value.note.trim(),
        },
        randomUUID,
      );
      try {
        await send.mutateAsync(attempt.current);
      } catch (error) {
        setRefused(
          errorReason(error) === "PRICE_CHANGED"
            ? t("payout.form.moneyChanged")
            : refuseFields(formApi, error, PAYOUT_FIELDS, "wallet"),
        );
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const { amount, method } = useStore(form.store, (state) => state.values);
  const coins = amountProblem(amount) ? 0n : (parseCoins(amount) ?? 0n);

  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="payout-form">
      <FormScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2">
        <View className="gap-1">
          <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
            {t("payout.form.title")}
          </Text>
          <Text className="text-center text-sm text-ink-soft">{t("payout.form.lead")}</Text>
        </View>
        {/* What is typed while a request is on its way would go with the form: the fields wait. */}
        <SentFields sending={submitting}>
          <View className="gap-3">
            <form.AppField
              name="amount"
              validators={{ onChange: ({ value }) => amountProblem(value) }}
            >
              {(field) => (
                <field.TextField
                  live
                  namespace="wallet"
                  testID="payout-amount"
                  label={t("payout.form.amount")}
                  keyboardType="number-pad"
                  maxLength={12}
                  hint={t("payout.form.amountHint", {
                    available: formatCoins(available),
                    minimum: formatCoins(terms.minCoins),
                  })}
                />
              )}
            </form.AppField>
            <View className="self-start">
              <Button
                testID="payout-all"
                size="sm"
                variant="secondary"
                onPress={() => form.setFieldValue("amount", available.toString())}
              >
                {t("payout.form.all")}
              </Button>
            </View>
          </View>
          <form.AppField name="method">
            {(field) => (
              <field.Field label={t("payout.form.method")}>
                {(value: PayoutMethodName, change) => (
                  <ChoiceChips
                    testID="payout-method"
                    label={t("payout.form.method")}
                    value={value}
                    onChange={change}
                    options={PAYOUT_METHOD_NAMES.map((name) => ({
                      value: name,
                      label: t(`payout.method.${name}`),
                    }))}
                  />
                )}
              </field.Field>
            )}
          </form.AppField>
          <form.AppField name="destination" validators={{ onChange: payoutDestinationRule }}>
            {(field) => (
              <field.TextField
                namespace="wallet"
                testID="payout-destination"
                label={t("payout.form.destination")}
                placeholder={t(`payout.form.destinationPlaceholder.${method}`)}
                multiline
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={PAYOUT_TEXT_MAX}
                hint={t("payout.form.destinationHint")}
              />
            )}
          </form.AppField>
          <form.AppField name="note" validators={{ onChange: payoutNoteRule }}>
            {(field) => (
              <field.TextField
                namespace="wallet"
                testID="payout-note"
                label={t("payout.form.note")}
                placeholder={t("payout.form.notePlaceholder")}
                multiline
                maxLength={PAYOUT_TEXT_MAX}
              />
            )}
          </form.AppField>
        </SentFields>
        {/* Over the button with what is wrong: the money is in sight at the tap that asks for it. */}
        <View className="flex-row items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <Text className="text-sm font-bold text-ink-soft">{t("payout.form.youGet")}</Text>
          <Text testID="payout-money" className="text-xl font-black text-ink">
            {formatMoney(payoutMoney(coins, rate.minorPer100Coins), rate.currency, i18n.language)}
          </Text>
        </View>
        <FormError testID="payout-refused">
          {submitting ? undefined : open ? t("earnings.blockedOpen") : refused}
        </FormError>
        <form.AppForm>
          <form.SubmitButton testID="payout-send" block disabled={open}>
            {t("payout.form.submit")}
          </form.SubmitButton>
        </form.AppForm>
      </FormScrollView>
    </Sheet>
  );
}
