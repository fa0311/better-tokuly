import { useQueryClient } from "@tanstack/react-query";
import { errorReason, type stamp } from "@tokuly/api";
import { stampKeys } from "@tokuly/core/stamps";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ConfirmDialog } from "#/components/confirm";
import { toast } from "#/components/toast";
import { useBalance } from "#/features/wallet/data";
import { coinText } from "#/features/wallet/parts";
import { errorMessage } from "#/lib/errors";
import { NS, purchasePack } from "./data";

/**
 * Asks before spending coins on a paid pack, as the web's `PurchaseDialog`: the price next to the
 * balance and what will be left; someone short is sent to the coin shop instead. The coins are
 * the ones already held: real-money top-ups stay in the wallet.
 */
export function PurchaseSheet({
  pack,
  open,
  onOpenChange,
}: {
  pack: stamp.PackSummary;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  // Kept current by the wallet's pushes: coins bought meanwhile show up on their own.
  const balance = useBalance();
  const coins = balance.data?.coins;
  const price = BigInt(pack.price);
  const short = coins !== undefined && coins < price ? price - coins : 0n;
  const [busy, setBusy] = useState(false);

  const buy = async () => {
    setBusy(true);
    try {
      if (await purchasePack(queryClient, pack)) {
        toast.success(t("toast.purchased", { name: pack.name }));
        onOpenChange(false);
      }
      void balance.refetch();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
      const reason = errorReason(error);
      // The price or the balance on screen is out of date: show the real ones.
      if (reason === "PRICE_CHANGED")
        void queryClient.invalidateQueries({ queryKey: stampKeys.all });
      if (reason === "INSUFFICIENT_COINS") void balance.refetch();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ConfirmDialog
      testID="purchase"
      open={open}
      onOpenChange={(next) => !busy && onOpenChange(next)}
      title={t("purchase.title")}
      description={t("purchase.lead")}
      cancelLabel={t("purchase.cancel")}
      confirmLabel={short > 0n ? t("purchase.topUp") : t("purchase.confirm")}
      loading={busy}
      confirmDisabled={coins === undefined}
      onConfirm={() => {
        if (short > 0n) {
          onOpenChange(false);
          router.push("/wallet/buy");
        } else void buy();
      }}
    >
      <View className="gap-2.5 rounded-2xl bg-surface-2 p-4">
        <Line label={t("purchase.price")} value={coinText(price)} testID="purchase-price" />
        <Line
          label={t("purchase.balance")}
          value={coins === undefined ? "…" : coinText(coins)}
          testID="purchase-balance"
        />
        {coins !== undefined && short === 0n && (
          <Line
            label={t("purchase.after")}
            value={coinText(coins - price)}
            testID="purchase-after"
          />
        )}
      </View>
      {short > 0n && (
        <Text
          accessibilityRole="alert"
          testID="purchase-short"
          className="rounded-2xl border-2 border-danger px-4 py-3 text-sm font-bold text-danger"
        >
          {t("purchase.short", { count: Number(short) })}
        </Text>
      )}
    </ConfirmDialog>
  );
}

function Line({ label, value, testID }: { label: string; value: string; testID: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="font-bold text-ink-soft">{label}</Text>
      <Text testID={testID} className="font-bold text-ink">
        {value}
      </Text>
    </View>
  );
}
