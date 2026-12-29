import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { wallet } from "@tokuly/api";
import {
  formatCoins,
  formatMoney,
  payoutAnswered,
  payoutStatusKey,
  payoutTone,
  payoutUnclear,
  walletKeys,
} from "@tokuly/core/wallet";
import { WALLET_ANSWERS } from "@tokuly/core/wallet/answers";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { asAccount } from "./data";
import { coinText, StatusChip } from "./parts";

/** A payout's state as a small label. */
export function PayoutStatusChip({ status }: { status: wallet.PayoutStatus }) {
  const { t } = useTranslation("wallet");
  return (
    <StatusChip testID="payout-status" tone={payoutTone(status)}>
      {t(payoutStatusKey(status))}
    </StatusChip>
  );
}

/** The coins of a payout with the money they turn into. */
export function PayoutAmount({
  payout,
  large,
}: {
  payout: wallet.PayoutRequest;
  /** For the head of a page. */
  large?: boolean;
}) {
  const { i18n } = useTranslation("wallet");
  return (
    <Text className={`font-black text-ink ${large ? "text-2xl" : "text-lg"}`}>
      {coinText(payout.coins)}
      <Text className={`font-bold text-ink-soft ${large ? "text-base" : "text-sm"}`}>
        {` → ${formatMoney(payout.payoutMinor, payout.currency, i18n.language)}`}
      </Text>
    </Text>
  );
}

/**
 * Withdrawing one's own request that waits for review, after a question; the coins return to the
 * earnings. It is asked and sent once at a time, on however many screens the request is shown (the
 * withdrawal is found in the account's mutation cache), and only as the account that was asked.
 */
export function useCancelPayout(payout: wallet.PayoutRequest | null | undefined) {
  const { t } = useTranslation("wallet");
  const queryClient = useQueryClient();
  const mutationKey = [...walletKeys.payout(payout?.id ?? ""), "cancel"];
  const pending = useIsMutating({ mutationKey }) > 0;
  const asking = useRef(false);
  const cancel = useMutation({
    mutationKey,
    mutationFn: (payoutId: string) =>
      asAccount((account) =>
        account.api.service(wallet.EarningsService).cancelPayoutRequest({ payoutId }),
      ),
    onSuccess: (answer) => {
      if (!answer) return;
      payoutAnswered(queryClient, answer);
      say(WALLET_ANSWERS, "payout.toast.cancelled");
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "wallet" }));
      payoutUnclear(queryClient);
    },
  });
  const ask = async () => {
    if (!payout || asking.current || queryClient.isMutating({ mutationKey }) > 0) return;
    asking.current = true;
    const yes = await confirm({
      title: t("payout.cancelConfirm.title"),
      description: t("payout.cancelConfirm.body", {
        count: Number(payout.coins),
        coins: formatCoins(payout.coins),
      }),
      confirmLabel: t("payout.cancelConfirm.confirm"),
      danger: true,
    });
    asking.current = false;
    if (yes) cancel.mutate(payout.id);
  };
  return { pending, ask: () => void ask() };
}
