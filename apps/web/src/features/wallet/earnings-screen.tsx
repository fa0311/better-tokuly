import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toDate, wallet } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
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
  uniqueById,
  walletQueries,
} from "@tokuly/core/wallet";
import { ChevronRight, Send } from "lucide-react";
import { useState } from "react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { TileCoin } from "#/components/ui/coins";
import { ConfirmDialog } from "#/components/ui/confirm";
import { StatTile, StatTiles } from "#/components/ui/facts";
import { FitNumber } from "#/components/ui/fit-text";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { SpanPicker } from "#/components/ui/span-picker";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { earningsClient, PAGE_SIZE } from "./api";
import { EarningsChart } from "./earnings-chart";
import { PayoutAmount, PayoutRequestDialog, PayoutStatusChip, useCancelPayout } from "./payouts";

/** The creator side of the wallet: what was earned, and getting it paid out. */
export function EarningsScreen() {
  const { t } = useTranslation(["wallet", "common"]);
  const [span, setSpan] = useState<SpanOfAYear>(DEFAULT_SPAN);
  const summary = useQuery({
    ...walletQueries.earnings(earningsClient, span),
    // Switching the period keeps the previous numbers on screen (dimmed) instead of flashing a skeleton.
    placeholderData: keepPreviousData,
  });
  const payouts = useInfiniteQuery(walletQueries.payouts(earningsClient, PAGE_SIZE));
  const requests = uniqueById(payouts.data?.pages.flatMap((page) => page.payouts) ?? []);

  if (summary.isLoadingError) {
    return (
      <Page title={t("earnings.title")} back="/wallet" wide>
        <NotRead query={summary} namespace="wallet" />
      </Page>
    );
  }

  return (
    <Page title={t("earnings.title")} back="/wallet" wide>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          {summary.data ? (
            <EarningsHero
              summary={summary.data}
              requests={payouts.isPending ? undefined : requests}
            />
          ) : (
            <Held>
              <Skeleton className="h-72 rounded-card" />
            </Held>
          )}
          <section>
            <Heading level={4}>{t("earnings.requests")}</Heading>
            {notRead(payouts) ? (
              <NotRead
                query={payouts}
                namespace="wallet"
                compact
                loading={
                  <Held>
                    <Skeleton className="mt-1 h-24 rounded-card" />
                  </Held>
                }
              />
            ) : requests.length > 0 ? (
              <>
                <ul className="mt-1 flex flex-col gap-3">
                  {requests.map((payout) => (
                    <li key={payout.id}>
                      <PayoutCard payout={payout} />
                    </li>
                  ))}
                </ul>
                <LoadMore query={payouts} />
              </>
            ) : (
              <Card className="mt-1 p-0">
                <EmptyState
                  emoji="🏦"
                  title={t("earnings.requestsEmpty")}
                  body={t("earnings.requestsEmptyBody")}
                />
              </Card>
            )}
          </section>
        </div>

        <section className="beside-lg min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Heading level={4}>{t("earnings.period")}</Heading>
            <SpanPicker spans={SPANS_OF_A_YEAR} value={span} onChange={setSpan} />
          </div>
          {summary.data ? (
            <div
              className={cn(
                "mt-3 flex flex-col gap-5 transition-opacity",
                summary.isPlaceholderData && "opacity-50",
              )}
            >
              <PeriodTotals summary={summary.data} />
              <EarningsChart series={summary.data.series} dates={earningsDates(span)} />
              <ByReason reasons={summary.data.byReason} />
            </div>
          ) : (
            <Skeleton className="mt-3 h-96 rounded-card" />
          )}
        </section>
      </div>
    </Page>
  );
}

/** What can be paid out right now, and the way to ask for it. */
function EarningsHero({
  summary,
  requests,
}: {
  summary: wallet.GetEarningsSummaryResponse;
  /** `undefined` until they are read. */
  requests: wallet.PayoutRequest[] | undefined;
}) {
  const { t, i18n } = useTranslation("wallet");
  const [dialog, setDialog] = useState<{ attempt: number; open: boolean }>({
    attempt: 0,
    open: false,
  });
  const terms = summary.payoutTerms;
  const me = useMe();
  const block = payoutBlock(summary, requests);
  const { underAge, open, canRequest } = block;
  const why = payoutBlockLine(block, { minAge: terms?.minAge, birthdateKnown: !!me?.birthdate });
  const waits = why?.key === "earnings.blockedOpen";
  const title = t(underAge ? "earnings.kept" : "earnings.available");

  return (
    <section className="sticker-lg rounded-card bg-surface p-5" aria-label={title}>
      <p className="text-sm font-black text-ink-soft">{title}</p>
      <div className="mt-1">
        <FitNumber
          as="p"
          smallest={24}
          before={<TileCoin />}
          value={summary.available}
          className="min-h-13.5 text-5xl leading-12 font-black tabular-nums"
        />
        {terms && (
          <p className="text-lg font-black text-ink-soft">
            ≈{" "}
            {formatMoney(
              payoutMoney(summary.available, terms.minorPer100Coins),
              terms.currency,
              i18n.language,
            )}
          </p>
        )}
      </div>

      <StatTiles className="mt-5">
        <StatTile label={t("earnings.pendingPayout")} value={summary.pendingPayout} />
        <StatTile label={t("earnings.lifetimeEarned")} value={summary.lifetimeEarned} />
        <StatTile label={t("earnings.lifetimePaidOut")} value={summary.lifetimePaidOut} />
      </StatTiles>

      <div className="mt-5">
        <Button
          block
          size="lg"
          icon={<Send className="size-5" />}
          disabled={!canRequest}
          onClick={() => setDialog((previous) => ({ attempt: previous.attempt + 1, open: true }))}
        >
          {t("earnings.request")}
        </Button>
        {/* Why the button is off, in words; never a dead button without a reason. */}
        {!requests && <Held />}
        {why?.key === "earnings.blockedMinimum" && (
          <ProgressBar
            tone="lime"
            className="mt-3"
            value={block.share}
            label={t("earnings.progress")}
          />
        )}
        {why && !waits && (
          <p
            className="mt-2 text-center text-sm font-bold text-balance text-ink-soft"
            data-testid={underAge ? "payout-under-age" : undefined}
          >
            {t(why.key, why.values)}
          </p>
        )}
      </div>

      {/* A request under way says so in the place of the terms: asking and taking back move nothing below. */}
      {terms && (
        <div className="mt-4 grid items-start text-center font-bold text-balance">
          <p
            inert={waits}
            className={cn("col-start-1 row-start-1 text-xs text-ink-faint", waits && "invisible")}
          >
            {t("earnings.terms", {
              minimum: formatCoins(terms.minCoins),
              rate: formatMoney(terms.minorPer100Coins, terms.currency, i18n.language),
              fee: terms.platformFeePercent,
            })}
          </p>
          <p
            inert={!waits}
            className={cn("col-start-1 row-start-1 text-sm text-ink-soft", !waits && "invisible")}
          >
            {t("earnings.blockedOpen")}
          </p>
        </div>
      )}

      {terms && dialog.attempt > 0 && (
        <PayoutRequestDialog
          key={dialog.attempt}
          open={dialog.open}
          onOpenChange={(open) => setDialog((previous) => ({ ...previous, open }))}
          available={summary.available}
          terms={terms}
          requested={open}
        />
      )}
    </section>
  );
}

/** One payout request in the list: its state, the amounts, the reviewer's word, and the way to withdraw it. */
function PayoutCard({ payout }: { payout: wallet.PayoutRequest }) {
  const { t, i18n } = useTranslation("wallet");
  const [confirming, setConfirming] = useState(false);
  const cancel = useCancelPayout();

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <PayoutAmount payout={payout} />
          <p className="mt-0.5 truncate text-sm text-ink-soft">
            {formatDate(i18n.language, toDate(payout.createdAt), "date")}
            {" · "}
            {t(payoutMethodKey(payout.method))}
          </p>
        </div>
        <PayoutStatusChip status={payout.status} />
      </div>
      {payout.reviewNote && (
        <p className="mt-3 rounded-2xl bg-surface-2 px-3 py-2 text-sm leading-relaxed">
          <span className="font-black">{t(reviewNoteKey(payout.status))}</span>
          <span className="whitespace-pre-wrap break-words"> {payout.reviewNote}</span>
        </p>
      )}
      <div className="mt-3 flex min-h-9 items-center justify-between gap-2">
        {payout.status === wallet.PayoutStatus.PENDING ? (
          <Button variant="secondary" size="sm" onClick={() => setConfirming(true)}>
            {t("payout.cancel")}
          </Button>
        ) : (
          <span />
        )}
        <Link
          to="/wallet/payouts/$payoutId"
          params={{ payoutId: payout.id }}
          className="flex items-center text-sm font-black text-brand"
        >
          {t("payout.details")}
          <ChevronRight className="size-4" />
        </Link>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("payout.cancelConfirm.title")}
        description={t("payout.cancelConfirm.body", {
          count: Number(payout.coins),
          coins: formatCoins(payout.coins),
        })}
        confirmLabel={t("payout.cancelConfirm.confirm")}
        danger
        send={() => cancel.mutateAsync(payout.id)}
      />
    </Card>
  );
}

/** The totals of the chosen period. */
function PeriodTotals({ summary }: { summary: wallet.GetEarningsSummaryResponse }) {
  const { t } = useTranslation("wallet");
  const totals = summary.period;
  const fee = summary.payoutTerms?.platformFeePercent;
  return (
    <Card className="p-4">
      <StatTiles>
        <StatTile
          label={t("earnings.totals.net")}
          before={<TileCoin />}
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
    </Card>
  );
}

/** Where the period's earnings came from, largest first, as ranked bars on one scale. */
function ByReason({ reasons }: { reasons: wallet.EarningsByReason[] }) {
  const { t } = useTranslation("wallet");
  const largest = reasons.reduce(
    (max, reason) => (reason.totals && reason.totals.net > max ? reason.totals.net : max),
    0n,
  );
  return (
    <Card className="p-4">
      <Heading level={3}>{t("earnings.byReason")}</Heading>
      {reasons.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-3">
          {reasons.map((reason) => {
            const net = reason.totals?.net ?? 0n;
            return (
              <li key={reason.reason}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate font-bold">
                    {reason.label || reason.reason}
                  </span>
                  <span className="shrink-0 text-sm font-bold text-ink-soft">
                    {t("earnings.reasonCount", { count: reason.totals?.count ?? 0 })}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-3">
                  <div className="h-3 min-w-0 flex-1 border-l border-ink-faint">
                    <div
                      className="h-full rounded-r-[4px] bg-brand"
                      style={{
                        width: `${largest > 0n ? Math.max(1, Number((net * 100n) / largest)) : 0}%`,
                      }}
                    />
                  </div>
                  <span className="w-16 shrink-0 text-right font-black tabular-nums">
                    {formatCoins(net)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("earnings.byReasonEmpty")}</p>
      )}
    </Card>
  );
}
