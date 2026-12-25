import { useQueryClient } from "@tanstack/react-query";
import { toDate, wallet } from "@tokuly/api";
import {
  EARNINGS_RANGES,
  type EarningsRange,
  formatCoins,
  formatMoney,
  payoutBlock,
  payoutMethodKey,
  payoutMoney,
  walletKeys,
} from "@tokuly/core/wallet";
import { router } from "expo-router";
import { Send } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { ChartCard, ColumnChart, RankedBars, StatTile, StatTiles } from "#/components/charts";
import { ChoiceChips } from "#/components/choice-chips";
import { LoadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Page, Skeleton } from "#/components/page";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { useEarnings, usePayouts } from "./data";
import { PayoutAmount, PayoutStatusChip, useCancelPayout } from "./earnings-parts";
import { coinText } from "./parts";
import { PayoutForm } from "./payout-form";

/** `/wallet/earnings`: the creator's side of the wallet: what was earned, and getting it paid out. */
export function EarningsScreen() {
  const { t } = useTranslation("wallet");
  const queryClient = useQueryClient();
  const [range, setRange] = useState<EarningsRange>("30d");
  const summary = useEarnings(range);
  const payouts = usePayouts();
  if (!summary.data && summary.isError)
    return (
      <LoadFailed
        testID="earnings-error"
        error={summary.error}
        namespace="wallet"
        retry={() => void summary.refetch()}
      />
    );
  return (
    <Page
      testID="wallet-earnings-screen"
      refresh={() =>
        Promise.all([
          summary.refetch(),
          queryClient.refetchQueries({ queryKey: walletKeys.payouts, type: "active" }),
        ])
      }
    >
      {summary.data ? (
        <Available
          summary={summary.data}
          // Unread, a request could be open: nothing is asked for until it is known.
          payouts={payouts.data ? payouts.requests : undefined}
        />
      ) : (
        <Skeleton className="h-72 w-full" />
      )}
      <Heading>{t("earnings.requests")}</Heading>
      {payouts.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : payouts.isLoadingError ? (
        <LoadFailed
          compact
          testID="payouts-error"
          error={payouts.error}
          namespace="wallet"
          retry={() => void payouts.refetch()}
        />
      ) : payouts.requests.length === 0 ? (
        <EmptyState
          emoji="🏦"
          title={t("earnings.requestsEmpty")}
          body={t("earnings.requestsEmptyBody")}
        />
      ) : (
        <>
          {payouts.requests.map((payout) => (
            <PayoutCard key={payout.id} payout={payout} />
          ))}
          <LoadMore button testID="payouts-more" query={payouts} />
        </>
      )}
      <Heading>{t("earnings.period")}</Heading>
      <ChoiceChips
        testID="earnings-range"
        label={t("earnings.period")}
        value={range}
        onChange={setRange}
        options={EARNINGS_RANGES.map((value) => ({ value, label: t(`earnings.ranges.${value}`) }))}
      />
      {summary.data ? (
        <View className={`gap-4 ${summary.isPlaceholderData ? "opacity-50" : ""}`}>
          <Period summary={summary.data} monthly={range === "12m"} />
        </View>
      ) : (
        <Skeleton className="h-96 w-full" />
      )}
    </Page>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="px-1 text-lg font-black text-ink">
      {children}
    </Text>
  );
}

/** What can be paid out now and the way to ask for it, or in words why not. */
function Available({
  summary,
  payouts,
}: {
  summary: wallet.GetEarningsSummaryResponse;
  payouts: wallet.PayoutRequest[] | undefined;
}) {
  const { t, i18n } = useTranslation("wallet");
  const { colors } = useTheme();
  const [asking, setAsking] = useState(false);
  const terms = summary.payoutTerms;
  const me = useMe();
  const { underAge, open, short, canRequest } = payoutBlock(summary, payouts ?? []);
  const share =
    terms && terms.minCoins > 0n
      ? Math.min(100, Number((summary.available * 100n) / terms.minCoins))
      : 0;
  return (
    <Card className="gap-4 p-5">
      <View>
        <Text className="text-sm font-black text-ink-soft">
          {t(underAge ? "earnings.kept" : "earnings.available")}
        </Text>
        <Text testID="earnings-available" className="text-4xl font-black text-ink">
          {coinText(summary.available)}
        </Text>
        {terms && (
          <Text testID="earnings-money" className="text-lg font-black text-ink-soft">
            ≈{" "}
            {formatMoney(
              payoutMoney(summary.available, terms.minorPer100Coins),
              terms.currency,
              i18n.language,
            )}
          </Text>
        )}
      </View>
      <StatTiles>
        <StatTile label={t("earnings.pendingPayout")} value={formatCoins(summary.pendingPayout)} />
        <StatTile
          label={t("earnings.lifetimeEarned")}
          value={formatCoins(summary.lifetimeEarned)}
        />
        <StatTile
          label={t("earnings.lifetimePaidOut")}
          value={formatCoins(summary.lifetimePaidOut)}
        />
      </StatTiles>
      <Button
        testID="payout-request"
        block
        size="lg"
        icon={<Send size={18} color={colors["on-brand"]} />}
        disabled={!canRequest || !payouts}
        onPress={() => setAsking(true)}
      >
        {t("earnings.request")}
      </Button>
      {underAge ? (
        <Text testID="payout-under-age" className="text-center text-sm font-bold text-ink-soft">
          {t(me?.birthdate ? "earnings.blockedAge" : "earnings.blockedBirthdate", {
            age: terms?.minAge,
          })}
        </Text>
      ) : open ? (
        <Text testID="payout-blocked" className="text-center text-sm font-bold text-ink-soft">
          {t("earnings.blockedOpen")}
        </Text>
      ) : short > 0n ? (
        <View className="gap-2">
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={t("earnings.progress")}
            accessibilityValue={{ min: 0, max: 100, now: share }}
            className="h-3 overflow-hidden rounded-full border-2 border-ink bg-surface-2"
          >
            <View className="h-full bg-lime" style={{ width: `${share}%` }} />
          </View>
          <Text testID="payout-blocked" className="text-center text-sm font-bold text-ink-soft">
            {t("earnings.blockedMinimum", { coins: formatCoins(short) })}
          </Text>
        </View>
      ) : null}
      {terms && (
        <Text className="text-center text-xs font-bold text-ink-soft">
          {t("earnings.terms", {
            minimum: formatCoins(terms.minCoins),
            rate: formatMoney(terms.minorPer100Coins, terms.currency, i18n.language),
            fee: terms.platformFeePercent,
          })}
        </Text>
      )}
      {asking && terms && (
        <PayoutForm
          available={summary.available}
          terms={terms}
          open={open}
          onClose={() => setAsking(false)}
        />
      )}
    </Card>
  );
}

/** One request in the list: its state, the amounts, the team's word, and the way to withdraw it. */
function PayoutCard({ payout }: { payout: wallet.PayoutRequest }) {
  const { t, i18n } = useTranslation("wallet");
  const cancel = useCancelPayout(payout);
  const rejected = payout.status === wallet.PayoutStatus.REJECTED;
  return (
    <Card testID={`payout-${payout.id}`} className="gap-3 p-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1">
          <PayoutAmount payout={payout} />
          <Text className="text-sm text-ink-soft">
            {toDate(payout.createdAt)?.toLocaleDateString(i18n.language, { dateStyle: "medium" })}
            {" · "}
            {t(payoutMethodKey(payout.method))}
          </Text>
        </View>
        <PayoutStatusChip status={payout.status} />
      </View>
      {payout.reviewNote !== "" && (
        <Text className="overflow-hidden rounded-2xl bg-surface-2 px-3 py-2 text-sm text-ink">
          <Text className="font-black">
            {t(rejected ? "payout.rejectedReason" : "payout.reviewNote")}
          </Text>{" "}
          {payout.reviewNote}
        </Text>
      )}
      <View className="flex-row items-center justify-between gap-3">
        {payout.status === wallet.PayoutStatus.PENDING ? (
          <Button
            testID="payout-cancel"
            size="sm"
            variant="secondary"
            loading={cancel.pending}
            onPress={cancel.ask}
          >
            {t("payout.cancel")}
          </Button>
        ) : (
          <View />
        )}
        <Pressable
          testID="payout-details"
          accessibilityRole="link"
          hitSlop={12}
          onPress={() => router.push(`/wallet/payouts/${payout.id}`)}
        >
          <Text className="text-sm font-black text-brand">{t("payout.details")} ›</Text>
        </Pressable>
      </View>
    </Card>
  );
}

/** The chosen period: its totals, day by day (or month by month), and where the coins came from. */
function Period({
  summary,
  monthly,
}: {
  summary: wallet.GetEarningsSummaryResponse;
  monthly: boolean;
}) {
  const { t, i18n } = useTranslation("wallet");
  const totals = summary.period;
  const fee = summary.payoutTerms?.platformFeePercent;
  const date = (point: wallet.EarningsPoint, options: Intl.DateTimeFormatOptions) =>
    toDate(point.periodStart)?.toLocaleDateString(i18n.language, options) ?? "";
  return (
    <>
      <StatTiles>
        <StatTile
          testID="earnings-net"
          label={t("earnings.totals.net")}
          value={coinText(totals?.net ?? 0n)}
        />
        <StatTile label={t("earnings.totals.gross")} value={formatCoins(totals?.gross ?? 0n)} />
        <StatTile
          label={
            fee === undefined
              ? t("earnings.totals.fee")
              : t("earnings.totals.feePercent", { percent: fee })
          }
          value={formatCoins(totals?.fee ?? 0n)}
        />
        <StatTile
          label={t("earnings.totals.count")}
          value={formatCoins(BigInt(totals?.count ?? 0))}
        />
      </StatTiles>
      <ChartCard title={t("earnings.chart.title")}>
        <ColumnChart
          testID="earnings-chart"
          title={t("earnings.chart.title")}
          format={(value) => coinText(BigInt(value))}
          emptyText={t("earnings.chart.empty")}
          points={summary.series.map((point) => ({
            value: Math.max(0, Number(point.totals?.net ?? 0n)),
            label: date(point, monthly ? { month: "short" } : { month: "numeric", day: "numeric" }),
            longLabel: date(
              point,
              monthly
                ? { year: "numeric", month: "long" }
                : { month: "long", day: "numeric", weekday: "short" },
            ),
          }))}
        />
      </ChartCard>
      <ChartCard title={t("earnings.byReason")}>
        <RankedBars
          testID="earnings-reasons"
          emptyText={t("earnings.byReasonEmpty")}
          bars={summary.byReason.map(({ reason, label, totals: part }) => ({
            key: reason,
            label: label || reason,
            value: Math.max(0, Number(part?.net ?? 0n)),
            valueText: `${coinText(part?.net ?? 0n)} · ${t("earnings.reasonCount", { count: part?.count ?? 0 })}`,
          }))}
        />
      </ChartCard>
    </>
  );
}
