import { useStore } from "@tanstack/react-form";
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
  payoutStatusKey,
  walletKeys,
} from "@tokuly/core/wallet";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Coins } from "#/components/ui/coins";
import { Dialog } from "#/components/ui/dialog";
import { reasonOf, refuseFields, useAppForm } from "#/components/ui/form";
import { SelectField } from "#/components/ui/select";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { earningsClient } from "./api";
import { StatusChip, type Tone } from "./parts";

const TONES: Partial<Record<wallet.PayoutStatus, Tone>> = {
  [wallet.PayoutStatus.PENDING]: "wait",
  [wallet.PayoutStatus.APPROVED]: "info",
  [wallet.PayoutStatus.REJECTED]: "bad",
  [wallet.PayoutStatus.PAID]: "good",
};

export function PayoutStatusChip({ status }: { status: wallet.PayoutStatus }) {
  const { t } = useTranslation("wallet");
  return <StatusChip tone={TONES[status] ?? "neutral"}>{t(payoutStatusKey(status))}</StatusChip>;
}

/**
 * The payout request form. Amounts are checked against the server's minimum
 * and the available earnings as they are typed; the server has the last word.
 * Mount it fresh for every request: each mount is one idempotent attempt.
 */
export function PayoutRequestDialog({
  open,
  onOpenChange,
  available,
  terms,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  available: bigint;
  terms: wallet.PayoutTerms;
}) {
  const { t, i18n } = useTranslation(["wallet", "common"]);
  const queryClient = useQueryClient();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const amountRule = payoutAmountRule(available, terms.minCoins);
  /** The wallet's own words for what is wrong with an amount, with the numbers in them. */
  const amountProblem = (text: string) => {
    const reason = reasonOf(amountRule, text);
    if (reason === "PAYOUT_BELOW_MINIMUM")
      return t("payout.form.belowMinimum", { coins: formatCoins(terms.minCoins) });
    if (reason === "INSUFFICIENT_EARNINGS")
      return t("payout.form.aboveAvailable", { coins: formatCoins(available) });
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
      try {
        const response = await earningsClient().requestPayout({
          coins: parseCoins(value.amount) ?? 0n,
          method: PAYOUT_METHODS[value.method],
          destination: value.destination.trim(),
          note: value.note.trim(),
          idempotencyKey,
        });
        payoutAnswered(queryClient, response);
        toast.success(t("payout.toast.requested"));
        onOpenChange(false);
      } catch (error) {
        const text = refuseFields(formApi, error, PAYOUT_FIELDS, "wallet");
        if (text) toast.error(text);
      }
    },
  });
  const [amount, method, sending] = useStore(form.store, (state) => [
    state.values.amount,
    state.values.method,
    state.isSubmitting,
  ]);
  const coins = amountProblem(amount) ? undefined : parseCoins(amount);

  return (
    <form.AppForm>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("payout.form.title")}
        description={t("payout.form.lead")}
        footer={
          <>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={sending}>
              {t("common:actions.cancel")}
            </Button>
            <form.SubmitButton form="wallet-payout-form">
              {t("payout.form.submit")}
            </form.SubmitButton>
          </>
        }
      >
        <form.Form id="wallet-payout-form" className="flex flex-col gap-4">
          {/* The amount is wrong the moment it is typed; do not wait for a submit to say so. */}
          <form.AppField
            name="amount"
            validators={{ onChange: ({ value }) => amountProblem(value) }}
          >
            {(field) => (
              <field.TextField
                live
                label={t("payout.form.amount")}
                inputMode="numeric"
                autoComplete="off"
                hint={t("payout.form.amountHint", {
                  available: formatCoins(available),
                  minimum: formatCoins(terms.minCoins),
                })}
                trailing={
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => field.handleChange(available.toString())}
                  >
                    {t("payout.form.all")}
                  </Button>
                }
              />
            )}
          </form.AppField>
          <div className="flex items-center justify-between rounded-2xl bg-surface-2 px-4 py-3">
            <span className="text-sm font-bold text-ink-soft">{t("payout.form.youGet")}</span>
            <span className="text-xl font-black">
              {formatMoney(
                payoutMoney(coins ?? 0n, terms.minorPer100Coins),
                terms.currency,
                i18n.language,
              )}
            </span>
          </div>
          <form.AppField name="method">
            {(field) => (
              <field.Control>
                {(value: PayoutMethodName, change) => (
                  <SelectField<PayoutMethodName>
                    label={t("payout.form.method")}
                    value={value}
                    onChange={change}
                    options={PAYOUT_METHOD_NAMES.map((key) => ({
                      value: key,
                      label: t(`payout.method.${key}`),
                    }))}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField name="destination" validators={{ onChange: payoutDestinationRule }}>
            {(field) => (
              <field.TextArea
                namespace="wallet"
                label={t("payout.form.destination")}
                maxLength={PAYOUT_TEXT_MAX}
                placeholder={t(`payout.form.destinationPlaceholder.${method}`)}
                hint={t("payout.form.destinationHint")}
              />
            )}
          </form.AppField>
          <form.AppField name="note" validators={{ onChange: payoutNoteRule }}>
            {(field) => (
              <field.TextArea
                namespace="wallet"
                label={t("payout.form.note")}
                maxLength={PAYOUT_TEXT_MAX}
                placeholder={t("payout.form.notePlaceholder")}
              />
            )}
          </form.AppField>
          {/* Lets the keyboard's "go" key send the form. */}
          <button type="submit" hidden />
        </form.Form>
      </Dialog>
    </form.AppForm>
  );
}

/** Withdrawing the user's own pending request; the coins return to their earnings. */
export function useCancelPayout() {
  const { t } = useTranslation("wallet");
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payoutId: string) => earningsClient().cancelPayoutRequest({ payoutId }),
    onSuccess: (response) => {
      payoutAnswered(queryClient, response);
      toast.success(t("payout.toast.cancelled"));
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "wallet" }));
      // Most likely reviewed a moment ago: show what it became.
      void queryClient.invalidateQueries({ queryKey: walletKeys.payouts });
    },
  });
}

/** Coins of a payout with the money they turn into. */
export function PayoutAmount({
  payout,
  large,
  className,
}: {
  payout: wallet.PayoutRequest /** For the head of a page or pane. */;
  large?: boolean;
  className?: string;
}) {
  const { i18n } = useTranslation("wallet");
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2", className)}>
      <Coins amount={payout.coins} className={cn(large && "text-2xl")} />
      <span className={cn("font-bold text-ink-soft", large ? "text-base" : "text-sm")}>
        → {formatMoney(payout.payoutMinor, payout.currency, i18n.language)}
      </span>
    </span>
  );
}
