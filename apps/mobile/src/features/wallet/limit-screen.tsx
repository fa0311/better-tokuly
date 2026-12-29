import { useStore } from "@tanstack/react-form";
import type { wallet } from "@tokuly/api";
import { typedDigits } from "@tokuly/core/format";
import {
  formatYen,
  limitPresets,
  limitSummary,
  limitTone,
  mayClearLimit,
  resetDay,
  usedShare,
} from "@tokuly/core/wallet";
import { WALLET_ANSWERS } from "@tokuly/core/wallet/answers";
import { OWN_LIMIT_FIELD_OF_REASON, ownLimitRule } from "@tokuly/core/wallet/rules";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Notice } from "#/components/notice";
import { NotRead, notRead, Page, Section } from "#/components/page";
import { ProgressBar } from "#/components/progress-bar";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { useSetSpendingLimit } from "./actions";
import { useSpendingLimit } from "./data";

/**
 * `/wallet/limit`: this month's spending against the monthly limit, and
 * choosing one's own. Under 18 only up to the ceiling; the server decides.
 */
export function SpendingLimitScreen() {
  const query = useSpendingLimit();
  const limit = query.data;
  return (
    <Page testID="wallet-limit-screen">
      {notRead(query) || !limit ? (
        <NotRead query={query} namespace="wallet" />
      ) : (
        <>
          <ThisMonth limit={limit} />
          <ChooseLimit limit={limit} />
        </>
      )}
    </Page>
  );
}

function ThisMonth({ limit }: { limit: wallet.SpendingLimit }) {
  const { t, i18n } = useTranslation("wallet");
  const { colors } = useTheme();
  const share = usedShare(limit);
  const line = limitSummary(limit, i18n.language);
  return (
    <View className="gap-3 rounded-card bg-surface p-5" style={sticker(colors)}>
      <Heading testID="wallet-limit-summary">{t(line.key, line.values)}</Heading>
      <View className="flex-row items-baseline justify-between">
        <Text className="text-sm font-bold text-ink-soft">{t("limit.spent")}</Text>
        <Text className="text-2xl font-black text-ink">
          {formatYen(limit.spentYen, i18n.language)}
        </Text>
      </View>
      {share !== null && limit.limitYen !== undefined && (
        <>
          <ProgressBar tone={limitTone(share)} value={share} label={t("limit.spent")} />
          <View className="flex-row justify-between">
            <Text className="text-xs font-bold text-ink-soft">
              {t("limit.of", { amount: formatYen(limit.limitYen, i18n.language) })}
            </Text>
            <Text className="text-xs font-bold text-ink-soft">
              {t("limit.resets", { date: resetDay(limit, i18n.language) })}
            </Text>
          </View>
        </>
      )}
      {limit.ceilingYen !== undefined && (
        <Notice>
          {t("limit.ceiling", { amount: formatYen(limit.ceilingYen, i18n.language) })}
        </Notice>
      )}
      <Text className="text-xs text-ink-faint">{t("limit.counts")}</Text>
    </View>
  );
}

/** One-tap amounts, any amount typed in, and (from 18) no limit at all. */
function ChooseLimit({ limit }: { limit: wallet.SpendingLimit }) {
  const { t, i18n } = useTranslation("wallet");
  const save = useSetSpendingLimit((limitYen) => {
    form.reset();
    say(WALLET_ANSWERS, limitYen === null ? "limit.cleared" : "limit.saved", {
      amount: limitYen === null ? undefined : formatYen(limitYen, i18n.language),
    });
  });
  /** A limit chosen with one press. */
  const choose = (limitYen: bigint | null) =>
    save.mutate(limitYen, {
      onError: (error) => toast.error(errorMessage(error, { namespace: "wallet" })),
    });
  const form = useAppForm({
    defaultValues: { amount: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(BigInt(value.amount));
      } catch (error) {
        showRefusal(formApi, error, OWN_LIMIT_FIELD_OF_REASON, "wallet");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const empty = useStore(form.store, (state) => state.values.amount === "");
  useUnsavedGuard(!empty);
  const canClear = mayClearLimit(limit);

  return (
    <Section title={t("limit.choose")}>
      <View className="gap-4 p-4">
        <Text testID="wallet-limit-own" className="text-sm font-bold text-ink">
          {t("limit.own")}:{" "}
          {limit.ownLimitYen === undefined
            ? t("limit.unlimited")
            : formatYen(limit.ownLimitYen, i18n.language)}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {limitPresets(limit).map((preset) => (
            <Button
              key={preset.toString()}
              testID={`wallet-limit-preset-${preset}`}
              variant={limit.ownLimitYen === preset ? "primary" : "secondary"}
              size="sm"
              disabled={save.isPending}
              onPress={() => choose(preset)}
            >
              {formatYen(preset, i18n.language)}
            </Button>
          ))}
        </View>
        <SentFields sending={submitting}>
          <form.AppField name="amount" validators={{ onChange: ownLimitRule(limit) }}>
            {(field) => (
              <field.TextField
                live
                sends
                namespace="wallet"
                testID="wallet-limit-input"
                label={t("limit.custom")}
                keyboardType="number-pad"
                input={typedDigits}
              />
            )}
          </form.AppField>
        </SentFields>
        <form.AppForm>
          <form.SubmitButton
            testID="wallet-limit-save"
            block
            disabled={empty || (save.isPending && !submitting)}
          >
            {t("limit.save")}
          </form.SubmitButton>
        </form.AppForm>
        {canClear && (
          <Button variant="ghost" disabled={save.isPending} onPress={() => choose(null)}>
            {t("limit.clear")}
          </Button>
        )}
      </View>
    </Section>
  );
}
