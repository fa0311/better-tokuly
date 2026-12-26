import { errorReason } from "@tokuly/api";
import type { PaymentSheet as Paying } from "@tokuly/core/miniapps";
import { formatCoins } from "@tokuly/core/wallet";
import { router } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { FormError } from "#/components/text-field";
import { useBalance } from "#/features/wallet/data";
import { coinText } from "#/features/wallet/parts";
import { errorMessage } from "#/lib/errors";
import { useScreenInFront } from "#/lib/screen-in-front";
import type { dev } from "./api";
import { ArmedButton, Asker, MiniAppSheet } from "./sheets";

const NS = "wallet";

/**
 * What a mini app asks to be paid, as the server has it, on Tokuly's own sheet over the web view: the
 * web's `PaymentSheet`. Everything has its room from the start (the balance, what is wrong, the way
 * out of it), so the sheet is as tall in every state. The screens its links open cover it; it is back,
 * with the balance read again, when the person is. A trial (the developer in their own draft) says
 * that no coins move.
 */
export function PaymentSheet({
  visible,
  miniApp,
  paying,
  onPay,
  onClose,
}: {
  visible: boolean;
  miniApp: dev.MiniApp;
  /** The last one while the sheet closes; none before the first. */
  paying: Paying | undefined;
  onPay(): void;
  /** `short`: closed with too few coins to pay. */
  onClose(short: boolean): void;
}) {
  const { t } = useTranslation(NS);
  const balance = useBalance();
  const inFront = useScreenInFront();
  const { refetch } = balance;
  const error = paying?.error;
  // `error`: read again after a refusal too.
  useEffect(() => {
    if (visible && inFront) void refetch();
  }, [visible, inFront, error, refetch]);
  if (!paying) return null;
  const { payment, confirming } = paying;
  const coins = balance.data?.coins;
  const { trial } = payment;
  const missing =
    !trial && coins !== undefined && coins < payment.amount ? payment.amount - coins : 0n;
  const short = missing > 0n;
  const close = () => onClose(short);
  const limited = errorReason(error) === "SPENDING_LIMIT_REACHED";
  const problem = short
    ? t("appPayment.short", { count: Number(missing), coins: formatCoins(missing) })
    : error
      ? errorMessage(error, { namespace: NS })
      : undefined;
  const unread = balance.isLoadingError ? "－" : "…";
  return (
    <MiniAppSheet
      visible={visible}
      testID="mini-app-payment"
      title={t(trial ? "appPayment.trial.title" : "appPayment.title")}
      lead={t(trial ? "appPayment.trial.lead" : "appPayment.lead")}
      onClose={close}
      busy={confirming}
      footer={
        <View className="gap-2">
          <ArmedButton
            testID="mini-app-pay"
            disabled={!trial && (coins === undefined || short)}
            busy={confirming}
            onPress={onPay}
          >
            {t(trial ? "appPayment.trial.confirm" : "appPayment.confirm", {
              count: Number(payment.amount),
              coins: formatCoins(payment.amount),
            })}
          </ArmedButton>
          <Button
            testID="mini-app-payment-cancel"
            variant="secondary"
            block
            disabled={confirming}
            onPress={close}
          >
            {t("appPayment.cancel")}
          </Button>
        </View>
      }
    >
      <Asker miniApp={miniApp} />
      <View className="items-center gap-1">
        <Text testID="mini-app-payment-title" className="text-center font-bold text-ink">
          {payment.title}
        </Text>
        <Text testID="mini-app-payment-amount" className="text-3xl font-black text-ink">
          {coinText(payment.amount)}
        </Text>
      </View>
      <View className="gap-2.5 rounded-2xl bg-surface-2 p-4">
        <Line
          label={t("appPayment.balance")}
          value={coins === undefined ? unread : coinText(coins)}
          testID="mini-app-payment-balance"
        />
        <Line
          label={t("appPayment.after")}
          value={
            coins === undefined
              ? unread
              : short
                ? "－"
                : coinText(coins - (trial ? 0n : payment.amount))
          }
          testID="mini-app-payment-after"
        />
      </View>
      <Text className="text-sm leading-5 text-ink-soft">
        {trial ? t("appPayment.trial.note") : t("appPayment.note", { name: miniApp.name })}
      </Text>
      <FormError testID="mini-app-payment-problem">{problem}</FormError>
      <View className="h-11 items-start justify-center">
        {(short || limited) && (
          <Button
            testID={short ? "mini-app-payment-buy" : "mini-app-payment-limit"}
            size="sm"
            variant="secondary"
            onPress={() => router.push(short ? "/wallet/buy" : "/wallet/limit")}
          >
            {t(short ? "appPayment.buy" : "appPayment.limit")}
          </Button>
        )}
      </View>
    </MiniAppSheet>
  );
}

function Line({ label, value, testID }: { label: string; value: string; testID: string }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className="font-bold text-ink-soft">{label}</Text>
      <Text testID={testID} className="font-bold text-ink">
        {value}
      </Text>
    </View>
  );
}
