import { useQueryClient } from "@tanstack/react-query";
import { toDate, wallet } from "@tokuly/api";
import { compactNumber, type DateShape, formatDate } from "@tokuly/core/format";
import { DEFAULT_SPAN, SPANS_OF_A_YEAR, type SpanOfAYear } from "@tokuly/core/span";
import {
  earningsDates,
  formatCoins,
  formatMoney,
  payoutBlock,
  payoutBlockLine,
  payoutMethodKey,
  payoutMoney,
  reviewNoteKey,
  walletKeys,
} from "@tokuly/core/wallet";
import { Send } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { ChartCard, ColumnChart, RankedBars } from "#/components/charts";
import { StatTile, StatTiles } from "#/components/facts";
import { FitText } from "#/components/fit-text";
import { Held, useHeld } from "#/components/held";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Page, Skeleton } from "#/components/page";
import { ProgressBar } from "#/components/progress-bar";
import { SeeAll } from "#/components/see-all";
import { SpanPicker } from "#/components/span-picker";
import { SteadyText } from "#/components/steady-text";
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
  const [span, setSpan] = useState<SpanOfAYear>(DEFAULT_SPAN);
  const summary = useEarnings(span);
  const payouts = usePayouts();
  if (summary.isLoadingError)
    return <NotRead testID="earnings-error" query={summary} namespace="wallet" />;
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
          payouts={payouts.isPending ? undefined : payouts.requests}
        />
      ) : (
        <Held>
          <Skeleton className="h-72 w-full" />
        </Held>
      )}
      <Heading>{t("earnings.requests")}</Heading>
      {notRead(payouts) ? (
        <NotRead
          compact
          testID="payouts-error"
          query={payouts}
          namespace="wallet"
          loading={
            <Held>
              <Skeleton className="h-24 w-full" />
            </Held>
          }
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
      <SpanPicker testID="earnings-range" spans={SPANS_OF_A_YEAR} value={span} onChange={setSpan} />
      {summary.data ? (
        <View className={`gap-4 ${summary.isPlaceholderData ? "opacity-50" : ""}`}>
          <Period summary={summary.data} dates={earningsDates(span)} />
        </View>
      ) : (
        <Skeleton className="h-96 w-full" />
      )}
    </Page>
  );
}

/** What can be paid out now and the way to ask for it, or in words why not. */
function Available({
  summary,
  payouts,
}: {
  summary: wallet.GetEarningsSummaryResponse;
  /** `undefined` while they are being read. */
  payouts: wallet.PayoutRequest[] | undefined;
}) {
  const { t, i18n } = useTranslation("wallet");
  const { colors } = useTheme();
  const [asking, setAsking] = useState(false);
  const terms = summary.payoutTerms;
  const me = useMe();
  const block = payoutBlock(summary, payouts);
  // Why it cannot be asked for now is a line of its own.
  useHeld({ isLoading: payouts === undefined });
  const { underAge, open, canRequest } = block;
  const why = payoutBlockLine(block, { minAge: terms?.minAge, birthdateKnown: !!me?.birthdate });
  const waits = why?.key === "earnings.blockedOpen";
  const conditions =
    terms &&
    t("earnings.terms", {
      minimum: formatCoins(terms.minCoins),
      rate: formatMoney(terms.minorPer100Coins, terms.currency, i18n.language),
      fee: terms.platformFeePercent,
    });
  return (
    <Card className="gap-4 p-5">
      <View>
        <Text className="text-sm font-black text-ink-soft">
          {t(underAge ? "earnings.kept" : "earnings.available")}
        </Text>
        <FitText
          testID="earnings-available"
          size={48}
          smallest={24}
          short={`🪙 ${compactNumber(i18n.language, summary.available)}`}
          className="text-5xl leading-[60px] font-black text-ink"
        >
          {coinText(summary.available)}
        </FitText>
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
        <StatTile label={t("earnings.pendingPayout")} value={summary.pendingPayout} />
        <StatTile label={t("earnings.lifetimeEarned")} value={summary.lifetimeEarned} />
        <StatTile label={t("earnings.lifetimePaidOut")} value={summary.lifetimePaidOut} />
      </StatTiles>
      <Button
        testID="payout-request"
        block
        size="lg"
        icon={<Send size={18} color={colors["on-brand"]} />}
        disabled={!canRequest}
        onPress={() => setAsking(true)}
      >
        {t("earnings.request")}
      </Button>
      {why && !waits && (
        <View className="gap-2">
          {why.key === "earnings.blockedMinimum" && (
            <ProgressBar tone="lime" value={block.share} label={t("earnings.progress")} />
          )}
          <Text
            testID={underAge ? "payout-under-age" : "payout-blocked"}
            className="text-center text-sm font-bold text-ink-soft"
          >
            {t(why.key, why.values)}
          </Text>
        </View>
      )}
      {/* A request under way says so in the place of the terms: asking and taking back move nothing below. */}
      {conditions !== undefined && (
        <SteadyText
          testID={waits ? "payout-blocked" : undefined}
          others={[conditions, t("earnings.blockedOpen")]}
          className="text-center text-xs font-bold text-ink-soft"
        >
          {waits ? t("earnings.blockedOpen") : conditions}
        </SteadyText>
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
  return (
    <Card testID={`payout-${payout.id}`} className="gap-3 p-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1">
          <PayoutAmount payout={payout} />
          <Text className="text-sm text-ink-soft">
            {formatDate(i18n.language, toDate(payout.createdAt), "date")}
            {" · "}
            {t(payoutMethodKey(payout.method))}
          </Text>
        </View>
        <PayoutStatusChip status={payout.status} />
      </View>
      {payout.reviewNote !== "" && (
        <Text className="overflow-hidden rounded-2xl bg-surface-2 px-3 py-2 text-sm text-ink">
          <Text className="font-black">{t(reviewNoteKey(payout.status))}</Text> {payout.reviewNote}
        </Text>
      )}
      <View className="min-h-[36px] flex-row items-center justify-between gap-3">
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
        <SeeAll testID="payout-details" href={`/wallet/payouts/${payout.id}`}>
          {t("payout.details")}
        </SeeAll>
      </View>
    </Card>
  );
}

/** The chosen period: its totals, day by day (or month by month), and where the coins came from. */
function Period({
  summary,
  dates,
}: {
  summary: wallet.GetEarningsSummaryResponse;
  /** How a point of the chart is named (`earningsDates`). */
  dates: { short: DateShape; long: DateShape };
}) {
  const { t, i18n } = useTranslation("wallet");
  const totals = summary.period;
  const fee = summary.payoutTerms?.platformFeePercent;
  const date = (point: wallet.EarningsPoint, shape: DateShape) =>
    formatDate(i18n.language, toDate(point.periodStart), shape) ?? "";
  return (
    <>
      <StatTiles>
        <StatTile
          testID="earnings-net"
          label={t("earnings.totals.net")}
          before="🪙 "
          value={totals?.net ?? 0n}
        />
        <StatTile label={t("earnings.totals.gross")} value={totals?.gross ?? 0n} />
        <StatTile
          label={
            fee === undefined
              ? t("earnings.totals.fee")
              : t("earnings.totals.feePercent", { percent: fee })
          }
          value={totals?.fee ?? 0n}
        />
        <StatTile label={t("earnings.totals.count")} value={totals?.count ?? 0} />
      </StatTiles>
      <ChartCard title={t("earnings.chart.title")}>
        <ColumnChart
          testID="earnings-chart"
          title={t("earnings.chart.title")}
          format={(value) => coinText(BigInt(value))}
          emptyText={t("earnings.chart.empty")}
          points={summary.series.map((point) => ({
            value: Math.max(0, Number(point.totals?.net ?? 0n)),
            label: date(point, dates.short),
            longLabel: date(point, dates.long),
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
