import { errorReason } from "@tokuly/api";
import type { PaymentSheet as Paying } from "@tokuly/core/miniapps";
import { unreadBecause } from "@tokuly/core/query";
import { formatCoins } from "@tokuly/core/wallet";
import { router } from "expo-router";
import { type ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { NotRead } from "#/components/page";
import { FormError } from "#/components/text-field";
import { useBalance } from "#/features/wallet/data";
import { coinText } from "#/features/wallet/parts";
import { errorMessage } from "#/lib/errors";
import { useScreenInFront } from "#/lib/screen-in-front";
import type { dev } from "./api";
import { ArmedButton, Asker, type Asking, MiniAppSheet } from "./sheets";

const NS = "wallet";

/** Where a payment is put before the person: these parts, in the order they are read. */
export interface PaymentParts {
  title: string;
  lead: string;
  body: ReactNode;
  buttons: ReactNode;
}

/**
 * What an application asks to be paid, as the server has it: the web's `PaymentQuestion`, the one
 * question of the sheet over a mini app (`PaymentSheet`) and of the screen any other application sends
 * the person to (`PayScreen`), each giving it its frame. Everything has its room from the start (the
 * balance, what is wrong, the way out of it), so it is as tall in every state. The screens its links
 * open cover it; it is back, with the balance read again, when the person is. A trial (the developer in
 * their own draft) says that no coins move.
 */
export function PaymentQuestion({
  shown = true,
  app,
  paying: { payment, confirming, error },
  declining = false,
  after,
  onPay,
  onClose,
  frame,
}: {
  /** Before the person now: the balance is read. */
  shown?: boolean;
  app: Asking;
  paying: Paying;
  /** The person's no is on its way. */
  declining?: boolean;
  /** What follows the answer, under what it is about. */
  after?: string;
  onPay(): void;
  /** `short`: closed with too few coins to pay. */
  onClose(short: boolean): void;
  frame(parts: PaymentParts & { close(): void }): ReactNode;
}) {
  const { t } = useTranslation(NS);
  const balance = useBalance();
  const inFront = useScreenInFront();
  const { refetch } = balance;
  // `error`: read again after a refusal too.
  useEffect(() => {
    if (shown && inFront) void refetch();
  }, [shown, inFront, error, refetch]);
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
  return frame({
    close,
    title: t(trial ? "appPayment.trial.title" : "appPayment.title"),
    lead: t(trial ? "appPayment.trial.lead" : "appPayment.lead"),
    buttons: (
      <View className="gap-2">
        <ArmedButton
          testID="mini-app-pay"
          disabled={declining || (!trial && (coins === undefined || short))}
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
          loading={declining}
          onPress={close}
        >
          {t("appPayment.cancel")}
        </Button>
      </View>
    ),
    body: (
      <>
        <Asker app={app} />
        <View className="items-center gap-1">
          <Text testID="mini-app-payment-title" className="text-center font-bold text-ink">
            {payment.title}
          </Text>
          <Text testID="mini-app-payment-amount" className="text-3xl font-black text-ink">
            {coinText(payment.amount)}
          </Text>
        </View>
        {unreadBecause(balance) === "failed" ? (
          <NotRead compact query={balance} />
        ) : (
          <View className="gap-2.5 rounded-2xl bg-surface-2 p-4">
            <Line
              label={t("appPayment.balance")}
              value={coins === undefined ? "…" : coinText(coins)}
              testID="mini-app-payment-balance"
            />
            <Line
              label={t("appPayment.after")}
              value={
                coins === undefined
                  ? "…"
                  : short
                    ? "－"
                    : coinText(coins - (trial ? 0n : payment.amount))
              }
              testID="mini-app-payment-after"
            />
          </View>
        )}
        <Text className="text-sm leading-5 text-ink-soft">
          {trial ? t("appPayment.trial.note") : t("appPayment.note", { name: app.name })}
        </Text>
        {after && <Text className="text-xs leading-4 text-ink-soft">{after}</Text>}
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
      </>
    ),
  });
}

/** A mini app's payment (`PaymentQuestion`), on Tokuly's own sheet over the web view. */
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
  if (!paying) return null;
  return (
    <PaymentQuestion
      shown={visible}
      app={miniApp}
      paying={paying}
      onPay={onPay}
      onClose={onClose}
      frame={({ title, lead, body, buttons, close }) => (
        <MiniAppSheet
          visible={visible}
          testID="mini-app-payment"
          title={title}
          lead={lead}
          onClose={close}
          busy={paying.confirming}
          footer={buttons}
        >
          {body}
        </MiniAppSheet>
      )}
    />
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
