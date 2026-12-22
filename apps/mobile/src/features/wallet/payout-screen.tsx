import { toDate, wallet } from "@tokuly/api";
import { formatCoins, type PayoutStep, payoutMethodKey, payoutSteps } from "@tokuly/core/wallet";
import { router } from "expo-router";
import { Check, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { usePayout } from "./data";
import { PayoutAmount, PayoutStatusChip, useCancelPayout } from "./earnings-parts";
import { Fact } from "./parts";

/** `/wallet/payouts/<id>`: one payout request from start to finish (where its notifications lead). */
export function PayoutScreen({ payoutId }: { payoutId: string }) {
  const { t } = useTranslation("wallet");
  const query = usePayout(payoutId);
  const payout = query.data;
  const cancel = useCancelPayout(payout);
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError)
    return (
      <LoadFailed
        testID="payout-error"
        error={query.error}
        namespace="wallet"
        retry={() => void query.refetch()}
      />
    );
  if (!payout)
    return (
      <EmptyState
        emoji="🏦"
        title={t("payout.notFound")}
        action={
          <Button variant="secondary" onPress={() => router.replace("/wallet/earnings")}>
            {t("payout.toEarnings")}
          </Button>
        }
      />
    );
  const steps = payoutSteps(payout);
  const method = t(payoutMethodKey(payout.method));
  return (
    <Page testID="wallet-payout-screen" refresh={() => query.refetch()}>
      <Card className="gap-5 p-5">
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1">
            <PayoutAmount payout={payout} large />
          </View>
          <PayoutStatusChip status={payout.status} />
        </View>
        <View>
          {steps.map((step, index) => (
            <Step
              key={step.name}
              step={step}
              coins={payout.coins}
              last={index === steps.length - 1}
            />
          ))}
        </View>
        {payout.status === wallet.PayoutStatus.PENDING && (
          <Button
            testID="payout-cancel"
            block
            variant="secondary"
            loading={cancel.pending}
            onPress={cancel.ask}
          >
            {t("payout.cancel")}
          </Button>
        )}
      </Card>
      <View className="rounded-card bg-surface px-4">
        <Fact label={t("payout.form.method")}>{method}</Fact>
        {payout.destination !== "" && (
          <Fact label={t("payout.form.destination")}>{payout.destination}</Fact>
        )}
        {payout.note !== "" && <Fact label={t("payout.note")}>{payout.note}</Fact>}
        <Fact label={t("payout.id")} last>
          {payout.id}
        </Fact>
      </View>
    </Page>
  );
}

/** One stage: reached (ticked), where it was stopped (crossed), or still ahead (hollow). */
function Step({ step, coins, last }: { step: PayoutStep; coins: bigint; last: boolean }) {
  const { t, i18n } = useTranslation("wallet");
  const { colors } = useTheme();
  const reached = step.state !== "ahead";
  const at = toDate(step.at)?.toLocaleString(i18n.language, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const small = "text-sm leading-relaxed text-ink-soft";
  return (
    <View testID={`payout-step-${step.name}`} className="flex-row gap-3">
      <View className="items-center">
        <View
          className={`size-7 items-center justify-center rounded-full border-2 ${
            step.state === "done"
              ? "border-ink bg-lime"
              : reached
                ? "border-ink bg-surface-3"
                : "border-line bg-surface-2"
          }`}
        >
          {step.state === "done" && <Check size={16} strokeWidth={3.5} color={INK_ON_BRIGHT} />}
          {step.state === "stopped" && <X size={16} strokeWidth={3.5} color={colors.ink} />}
        </View>
        {!last && <View className={`min-h-4 w-0.5 flex-1 ${reached ? "bg-ink" : "bg-line"}`} />}
      </View>
      <View className={`min-w-0 flex-1 gap-1 pt-0.5 ${last ? "" : "pb-5"}`}>
        <Text className={`font-black ${reached ? "text-ink" : "text-ink-soft"}`}>
          {t(`payout.steps.${step.name}`)}
        </Text>
        {at && <Text className="text-sm text-ink-soft">{at}</Text>}
        {step.name === "reviewing" && (
          <Text className={small}>{t("payout.steps.reviewingBody")}</Text>
        )}
        {step.note && (
          <Text
            selectable
            className="overflow-hidden rounded-2xl bg-surface-2 px-3 py-2 text-sm text-ink"
          >
            <Text className="font-black">{t(step.note.label)}</Text> {step.note.text}
          </Text>
        )}
        {step.returned && (
          <Text className={small}>{t("payout.steps.returned", { coins: formatCoins(coins) })}</Text>
        )}
      </View>
    </View>
  );
}
