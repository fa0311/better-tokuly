import type { wallet } from "@tokuly/api";
import {
  checkoutStep,
  DEVELOPMENT_PROVIDER,
  providerName,
  purchaseState,
  purchaseTimeLeft,
  safeCheckoutUrl,
} from "@tokuly/core/wallet";
import { WALLET_ANSWERS } from "@tokuly/core/wallet/answers";
import * as WebBrowser from "expo-web-browser";
import { CircleCheck, CircleX, Clock3, FlaskConical, Hourglass } from "lucide-react-native";
import { type ReactNode, useEffect, useEffectEvent, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { toast } from "#/components/toast";
import { useOnAppActive } from "#/lib/app-state";
import { useNow } from "#/lib/clock";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { usePurchaseActions } from "./actions";
import { useCoinBurst } from "./celebration";
import { coinText, StatusChip } from "./parts";

/** A purchase's state as a small label. */
export function PurchaseStatusChip({
  purchase,
}: {
  purchase: Pick<wallet.Purchase, "status" | "checkoutUrl">;
}) {
  const { t } = useTranslation("wallet");
  const { name, tone } = purchaseState(purchase);
  return (
    <StatusChip testID={`wallet-purchase-${name}`} tone={tone}>
      {t(`purchase.status.${name}`)}
    </StatusChip>
  );
}

/** Marks a purchase made with the development provider: no money moved. */
export function DevelopmentNote() {
  const { t } = useTranslation("wallet");
  const { colors } = useTheme();
  return (
    <View
      testID="wallet-development-note"
      className="flex-row items-start gap-2 rounded-2xl border-2 border-dashed border-ink-faint bg-surface-2 px-3 py-2.5"
    >
      <FlaskConical size={16} color={colors["ink-soft"]} />
      <Text className="flex-1 text-sm font-bold text-ink-soft">
        {t("provider.developmentNote")}
      </Text>
    </View>
  );
}

/**
 * Where a purchase stands and what the buyer can do next: pay at the
 * provider, ask whether it arrived, give up, or enjoy the coins. Shown in
 * the shop's purchase sheet and on the purchase's own screen; `footer` is
 * the navigation under the state (close, back to the shop…).
 *
 * A provider with a hosted page gives `checkoutUrl`: it opens in the
 * system's browser tab, and when the person is back the provider is asked
 * at once whether the payment arrived (the provider's webhook may push the
 * answer first). A provider with an in-app purchase SDK (Google Play,
 * App Store) has no client in the app yet — the server has none either, only
 * the development provider and hosted pages — and would hand its receipt to
 * `check(proof)` from here.
 */
export function PurchaseProgress({
  purchase,
  celebrate,
  footer,
}: {
  purchase: wallet.Purchase;
  /** Throws coins when the purchase is, or becomes, completed. */
  celebrate?: boolean;
  footer?: ReactNode;
}) {
  const { t } = useTranslation("wallet");
  const { colors } = useTheme();
  const step = checkoutStep(purchase);
  const pending = step === "redirect" || step === "waiting";
  const { burst, fire } = useCoinBurst();
  const landed = useEffectEvent(fire);
  useEffect(() => {
    if (celebrate && step === "completed") landed();
  }, [celebrate, step]);
  const { confirm, cancel, check } = usePurchaseActions(
    purchase.id,
    () => say(WALLET_ANSWERS, "purchase.toast.stillPending"),
    (message) => toast.error(message),
  );

  // Coming back to the app (or from the provider's page): ask whether the payment arrived.
  // One question at a time, whoever raised it.
  const asking = useRef(false);
  const ask = confirm.mutate;
  const askQuietly = () => {
    if (asking.current) return;
    asking.current = true;
    ask("", { onSettled: () => (asking.current = false) });
  };
  useOnAppActive(askQuietly, pending);

  const checkoutUrl = safeCheckoutUrl(purchase.checkoutUrl);
  const openCheckout = async () => {
    if (!checkoutUrl) return;
    await WebBrowser.openBrowserAsync(checkoutUrl);
    askQuietly();
  };

  const total = purchase.coins + purchase.bonusCoins;
  const failed = step === "failed" || step === "cancelled" || step === "expired";
  return (
    <View testID="wallet-purchase-progress" className="items-center gap-3">
      {step === "completed" && (
        <>
          <View
            className="h-20 w-20 items-center justify-center rounded-full bg-lime"
            style={sticker(colors)}
          >
            <CircleCheck size={40} color={INK_ON_BRIGHT} />
            {burst}
          </View>
          <Heading>{t("purchase.completed.title")}</Heading>
          <Text testID="wallet-purchase-total" className="text-3xl font-black text-ink">
            {coinText(total, true)}
          </Text>
          {purchase.provider === DEVELOPMENT_PROVIDER && <DevelopmentNote />}
        </>
      )}

      {pending && (
        <>
          <View
            className="h-20 w-20 items-center justify-center rounded-full bg-sun"
            style={sticker(colors)}
          >
            <Hourglass size={36} color={INK_ON_BRIGHT} />
          </View>
          <Heading>
            {t(step === "redirect" ? "purchase.redirect.title" : "purchase.waiting.title")}
          </Heading>
          <Text className="px-2 text-center text-sm leading-5 text-ink-soft">
            {t(step === "redirect" ? "purchase.redirect.body" : "purchase.waiting.body", {
              provider: providerName(purchase.provider, t),
            })}
          </Text>
          <ExpiryNote purchase={purchase} />
          {checkoutUrl && (
            <Button
              center
              testID="wallet-purchase-open"
              size="lg"
              onPress={() => void openCheckout()}
            >
              {t("purchase.actions.openCheckout")}
            </Button>
          )}
          <View className="flex-row flex-wrap justify-center gap-2">
            <Button
              testID="wallet-purchase-check"
              variant="secondary"
              loading={confirm.isPending}
              onPress={() => check()}
            >
              {t("purchase.actions.check")}
            </Button>
            <Button
              testID="wallet-purchase-cancel"
              variant="ghost"
              loading={cancel.isPending}
              onPress={() => cancel.mutate()}
            >
              {t("purchase.actions.cancel")}
            </Button>
          </View>
        </>
      )}

      {failed && (
        <>
          <View
            className="h-20 w-20 items-center justify-center rounded-full bg-surface-3"
            style={sticker(colors)}
          >
            {step === "expired" ? (
              <Clock3 size={36} color={colors.ink} />
            ) : (
              <CircleX size={36} color={colors.ink} />
            )}
          </View>
          <Heading>{t(`purchase.${step}.title`)}</Heading>
          <Text className="px-2 text-center text-sm leading-5 text-ink-soft">
            {t(`purchase.${step}.body`)}
          </Text>
          {step === "failed" && purchase.failureReason !== "" && (
            <Chip>{purchase.failureReason}</Chip>
          )}
          {/* A payment always wins: if money did leave the account, asking again turns this purchase into coins. */}
          <Button
            center
            testID="wallet-purchase-paid-anyway"
            variant="ghost"
            size="sm"
            loading={confirm.isPending}
            onPress={() => check()}
          >
            {t("purchase.actions.paidAnyway")}
          </Button>
        </>
      )}

      {footer && <View className="mt-2 w-full gap-2">{footer}</View>}
    </View>
  );
}

/** How long an unpaid purchase can still be paid. */
function ExpiryNote({ purchase }: { purchase: wallet.Purchase }) {
  const { t } = useTranslation("wallet");
  const left = purchaseTimeLeft(purchase, useNow(30_000));
  return left ? (
    <Text className="text-sm font-bold text-ink-soft">{t(left.key, left.values)}</Text>
  ) : null;
}
