import { useQuery } from "@tanstack/react-query";
import { toDate, wallet } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import {
  formatCoins,
  type PayoutStep,
  payoutMethodKey,
  payoutSteps,
  walletQueries,
} from "@tokuly/core/wallet";
import { Check, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Fact, Facts } from "#/components/ui/facts";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { earningsClient } from "./api";
import { LinkButton } from "./parts";
import { PayoutAmount, PayoutStatusChip, useCancelPayout } from "./payouts";

/** One payout request from start to finish (where the "payout approved / rejected / paid" notifications lead). */
export function PayoutScreen({ payoutId }: { payoutId: string }) {
  const { t, i18n } = useTranslation("wallet");
  const query = useQuery(walletQueries.payout(earningsClient, payoutId));
  const payout = query.data;
  const [confirming, setConfirming] = useState(false);
  const cancel = useCancelPayout();
  const format = (value: Date | undefined) => formatDate(i18n.language, value, "dateTime");

  return (
    <Page title={t("payout.title")} back="/wallet/earnings">
      {notRead(query) || !payout ? (
        <NotRead
          query={query}
          namespace="wallet"
          loading={<Skeleton className="h-80 rounded-card" />}
          gone={
            <LinkButton to="/wallet/earnings" variant="secondary">
              {t("payout.toEarnings")}
            </LinkButton>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          <Card>
            <div className="flex items-start justify-between gap-3">
              <PayoutAmount payout={payout} large />
              <PayoutStatusChip status={payout.status} />
            </div>
            <ol className="mt-5">
              {payoutSteps(payout).map((step, index, steps) => (
                <Step
                  key={step.name}
                  step={step}
                  last={index === steps.length - 1}
                  time={format(toDate(step.at))}
                >
                  {step.name === "reviewing" && t("payout.steps.reviewingBody")}
                  {step.note && <Quote label={t(step.note.label)}>{step.note.text}</Quote>}
                  {step.returned && (
                    <p className="mt-1">
                      {t("payout.steps.returned", {
                        count: Number(payout.coins),
                        coins: formatCoins(payout.coins),
                      })}
                    </p>
                  )}
                </Step>
              ))}
            </ol>
            {payout.status === wallet.PayoutStatus.PENDING && (
              <Button
                variant="secondary"
                block
                className="mt-2"
                onClick={() => setConfirming(true)}
              >
                {t("payout.cancel")}
              </Button>
            )}
          </Card>

          <Card className="py-2">
            <Facts>
              <Fact label={t("payout.form.method")}>{t(payoutMethodKey(payout.method))}</Fact>
              {payout.destination && (
                <Fact stack label={t("payout.form.destination")}>
                  <span className="whitespace-pre-wrap">{payout.destination}</span>
                </Fact>
              )}
              {payout.note && (
                <Fact stack label={t("payout.note")}>
                  <span className="whitespace-pre-wrap">{payout.note}</span>
                </Fact>
              )}
              <Fact stack label={t("payout.id")}>
                <span className="break-all font-mono text-xs font-normal text-ink-soft">
                  {payout.id}
                </span>
              </Fact>
            </Facts>
          </Card>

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
            loading={cancel.isPending}
            onConfirm={() => cancel.mutate(payout.id, { onSettled: () => setConfirming(false) })}
          />
        </div>
      )}
    </Page>
  );
}

/** One stage of a payout's journey: reached (ticked), where it was stopped (crossed), or still ahead (hollow). */
function Step({
  step,
  last,
  time,
  children,
}: {
  step: PayoutStep;
  last: boolean;
  time?: string;
  children?: ReactNode;
}) {
  const { t } = useTranslation("wallet");
  const done = step.state === "done";
  const stopped = step.state === "stopped";
  const reached = done || stopped;
  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      {!last && (
        <span
          aria-hidden
          className={cn(
            "absolute top-7 bottom-0 left-[13px] w-0.5",
            reached ? "bg-ink" : "bg-line",
          )}
        />
      )}
      <span
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full border-2",
          done
            ? "border-ink bg-lime text-[#17122b]"
            : stopped
              ? "border-ink bg-surface-3 text-ink"
              : "border-line bg-surface-2",
        )}
      >
        {done && <Check className="size-4" strokeWidth={3.5} />}
        {stopped && <X className="size-4" strokeWidth={3.5} />}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className={cn("font-black", !reached && "text-ink-soft")}>
          {t(`payout.steps.${step.name}`)}
        </p>
        {time && <p className="text-sm text-ink-soft">{time}</p>}
        <div className="mt-1 text-sm leading-relaxed text-ink-soft empty:hidden">{children}</div>
      </div>
    </li>
  );
}

function Quote({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="rounded-2xl bg-surface-2 px-3 py-2 text-ink">
      <span className="font-black">{label}</span>{" "}
      <span className="whitespace-pre-wrap break-words">{children}</span>
    </p>
  );
}
