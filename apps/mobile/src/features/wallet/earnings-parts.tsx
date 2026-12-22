import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { wallet } from "@tokuly/api";
import {
  formatCoins,
  formatMoney,
  payoutAnswered,
  payoutStatusKey,
  walletKeys,
} from "@tokuly/core/wallet";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { type Account, currentAccount } from "#/features/session/account";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { asAccount } from "./data";
import { coinText } from "./parts";

/** A payout's state as a small pill: lime when paid, sun while waiting, sky once approved, grey when it is over. */
export function PayoutStatusChip({ status }: { status: wallet.PayoutStatus }) {
  const { t } = useTranslation("wallet");
  const { colors } = useTheme();
  const tint = {
    [wallet.PayoutStatus.PENDING]: colors.sun,
    [wallet.PayoutStatus.APPROVED]: colors.sky,
    [wallet.PayoutStatus.PAID]: colors.lime,
  }[status as number];
  return (
    <Text
      testID="payout-status"
      className="overflow-hidden rounded-full px-2.5 py-1 text-xs font-black"
      style={{
        backgroundColor: tint ?? colors["surface-2"],
        color: tint ? INK_ON_BRIGHT : colors["ink-soft"],
      }}
    >
      {t(payoutStatusKey(status))}
    </Text>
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
    // Offline it fails at once and says so, instead of being sent whenever the network is back.
    networkMode: "always",
    mutationFn: ({ payoutId, owner }: { payoutId: string; owner: Account | null }) =>
      asAccount(
        (account) => account.api.service(wallet.EarningsService).cancelPayoutRequest({ payoutId }),
        owner,
      ),
    onSuccess: (answer) => {
      if (!answer) return;
      payoutAnswered(queryClient, answer);
      toast.success(t("payout.toast.cancelled"));
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "wallet" }));
      // Reviewed a moment ago, or withdrawn and the answer lost: show what it became.
      void queryClient.invalidateQueries({ queryKey: walletKeys.payouts });
      void queryClient.invalidateQueries({ queryKey: walletKeys.earnings });
    },
  });
  const ask = async () => {
    if (!payout || asking.current || queryClient.isMutating({ mutationKey }) > 0) return;
    const owner = currentAccount();
    asking.current = true;
    const yes = await confirm({
      title: t("payout.cancelConfirm.title"),
      description: t("payout.cancelConfirm.body", { coins: formatCoins(payout.coins) }),
      confirmLabel: t("payout.cancelConfirm.confirm"),
      danger: true,
    });
    asking.current = false;
    if (yes) cancel.mutate({ payoutId: payout.id, owner });
  };
  return { pending, ask: () => void ask() };
}
