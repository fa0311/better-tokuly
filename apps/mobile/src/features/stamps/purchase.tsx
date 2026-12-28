import { useQueryClient } from "@tanstack/react-query";
import { errorReason, type stamp } from "@tokuly/api";
import { unreadBecause } from "@tokuly/core/query";
import { stampKeys, stampQueries } from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ConfirmDialog } from "#/components/confirm";
import { NotRead } from "#/components/page";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useBalance } from "#/features/wallet/data";
import { coinText } from "#/features/wallet/parts";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { NS, purchasePack, storeClient } from "./data";

/**
 * Asks before spending coins on a paid pack, as the web's `PurchaseDialog`: the price next to the
 * balance and what will be left; someone short is sent to the coin shop instead. The coins are
 * the ones already held: real-money top-ups stay in the wallet. Mount it fresh each time it is
 * opened: it keeps the price it opened with until the server says another one.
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
  const failed = unreadBecause(balance) === "failed";
  // The price this confirmation is for, whatever the store says since.
  const [offered, setOffered] = useState(pack.price);
  /** The server refused the price shown before: the one shown now is new. */
  const [repriced, setRepriced] = useState(false);
  const price = BigInt(offered);
  const short = coins !== undefined && coins < price ? price - coins : 0n;
  const [busy, setBusy] = useState(false);

  const buy = async () => {
    setBusy(true);
    setRepriced(false);
    try {
      if (await purchasePack(queryClient, pack.id, offered)) {
        say(STAMPS_ANSWERS, "toast.purchased", { name: pack.name });
        onOpenChange(false);
      }
      void balance.refetch();
    } catch (error) {
      void balance.refetch();
      if (errorReason(error) !== "PRICE_CHANGED")
        return void toast.error(errorMessage(error, { namespace: NS }));
      // The new price takes the old one's place, and is agreed to anew.
      const now = await queryClient
        .fetchQuery({ ...stampQueries.pack(storeClient, pack.id), staleTime: 0 })
        .catch(() => undefined);
      if (now?.summary) setOffered(now.summary.price);
      setRepriced(true);
      void queryClient.invalidateQueries({ queryKey: stampKeys.all });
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
        {!failed && (
          <>
            <Line
              label={t("purchase.balance")}
              value={coins === undefined ? "…" : coinText(coins)}
              testID="purchase-balance"
            />
            <Line
              label={t("purchase.after")}
              value={coins === undefined ? "…" : short > 0n ? "－" : coinText(coins - price)}
              testID="purchase-after"
            />
          </>
        )}
      </View>
      {failed && <NotRead compact query={balance} />}
      <FormError testID="purchase-wrong">
        {short > 0n
          ? t("purchase.short", { count: Number(short) })
          : repriced
            ? t("errors:PRICE_CHANGED")
            : undefined}
      </FormError>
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
