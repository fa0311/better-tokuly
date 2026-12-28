import { Link } from "@tanstack/react-router";
import { errorReason } from "@tokuly/api";
import type { PaymentSheet as Paying } from "@tokuly/core/miniapps";
import { unreadBecause } from "@tokuly/core/query";
import { formatCoins } from "@tokuly/core/wallet";
import { type ReactNode, useEffect, useRef } from "react";
import { Button } from "#/components/ui/button";
import { Coins } from "#/components/ui/coins";
import { Dialog } from "#/components/ui/dialog";
import { FormError } from "#/components/ui/form";
import { NotRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { type BalanceState, useBalance } from "#/features/wallet";
import { useArmed } from "#/lib/armed";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import type { dev } from "./api";
import { Asker, type Asking } from "./sheets";

const NS = "wallet";

/** Where a payment is put before the person: these parts, in the order they are read. */
export interface PaymentParts {
  title: string;
  lead: string;
  body: ReactNode;
  buttons: ReactNode;
}

/**
 * What an application asks to be paid, as the server has it: the one question of the sheet over a mini
 * app (`PaymentSheet`) and of the page any other application sends the person to (`PayPage`), each
 * giving it its frame. The title is the developer's text: plain, and nothing in it is a link.
 * Everything has its room from the start (the balance, what is wrong, the way out of it), so it is as
 * tall in every state and the button is never moved under the finger. "Pay" is armed like "Allow"
 * (`ConsentSheet`). A trial (the developer in their own draft) says that no coins move: the balance
 * after it is the one before.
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
  /** Before the person now: the balance is read, and counts from here. */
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
  const balance = useCurrentBalance(shown, error);
  const { coins } = balance;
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
      <div className="flex w-full flex-col gap-2">
        <PayButton
          ready={!declining && (trial || (coins !== undefined && !short))}
          busy={confirming}
          label={t(trial ? "appPayment.trial.confirm" : "appPayment.confirm", {
            count: Number(payment.amount),
            coins: formatCoins(payment.amount),
          })}
          onPay={onPay}
        />
        <Button block variant="secondary" disabled={confirming} loading={declining} onClick={close}>
          {t("appPayment.cancel")}
        </Button>
      </div>
    ),
    body: (
      <div className="flex flex-col gap-4" data-testid="mini-app-payment">
        <Asker app={app} />
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="max-w-full font-bold break-words" data-testid="mini-app-payment-title">
            {payment.title}
          </p>
          <p data-testid="mini-app-payment-amount">
            <Coins amount={payment.amount} size="lg" />
          </p>
        </div>
        {unreadBecause(balance.read) === "failed" ? (
          <NotRead compact query={balance.read} />
        ) : (
          <dl className="flex flex-col gap-2.5 rounded-2xl bg-surface-2 p-4 font-bold">
            <Line label={t("appPayment.balance")} testId="mini-app-payment-balance">
              <BalanceValue value={coins} />
            </Line>
            <Line label={t("appPayment.after")} testId="mini-app-payment-after">
              <BalanceValue
                value={
                  coins === undefined || short ? undefined : coins - (trial ? 0n : payment.amount)
                }
                none={short}
              />
            </Line>
          </dl>
        )}
        <p className="text-sm leading-relaxed text-ink-soft">
          {trial ? t("appPayment.trial.note") : t("appPayment.note", { name: app.name })}
        </p>
        {after && <p className="text-xs leading-relaxed text-ink-soft">{after}</p>}
        <div>
          <FormError error={problem} data-testid="mini-app-payment-problem" />
          {/* In a tab of its own: what asked and this question are still here when the person is back. */}
          <p className="flex h-6 items-center px-1 text-sm font-bold">
            {(short || limited) && (
              <Link
                to={short ? "/wallet/buy" : "/wallet/limit"}
                target="_blank"
                className="text-brand underline decoration-2 underline-offset-2"
              >
                {t(short ? "appPayment.buy" : "appPayment.limit")}
              </Link>
            )}
          </p>
        </div>
      </div>
    ),
  });
}

/** A mini app's payment (`PaymentQuestion`), on Tokuly's own sheet over the frame. */
export function PaymentSheet({
  open,
  miniApp,
  paying,
  onPay,
  onClose,
}: {
  open: boolean;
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
      shown={open}
      app={miniApp}
      paying={paying}
      onPay={onPay}
      onClose={onClose}
      frame={({ title, lead, body, buttons, close }) => (
        <Dialog
          open={open}
          onOpenChange={(next) => !next && close()}
          dismissible={!paying.confirming}
          title={title}
          description={lead}
          footer={open && buttons}
        >
          {body}
        </Dialog>
      )}
    />
  );
}

/** The balance, read again as the sheet opens, after a refusal and when the person is back from another tab. */
function useCurrentBalance(open: boolean, error: unknown): BalanceState {
  const balance = useBalance();
  const latest = useRef(balance);
  latest.current = balance;
  // `error`: read again after a refusal too.
  useEffect(() => {
    if (!open) return;
    const read = () => void latest.current.refresh();
    read();
    window.addEventListener("focus", read);
    return () => window.removeEventListener("focus", read);
  }, [open, error]);
  return balance;
}

function BalanceValue({
  value,
  none = false,
}: {
  value: bigint | undefined;
  /** There is no such amount. */
  none?: boolean;
}) {
  if (value !== undefined) return <Coins amount={value} />;
  if (none) return "－";
  return <Skeleton className="h-6 w-16" />;
}

function Line({ label, testId, children }: { label: string; testId: string; children: ReactNode }) {
  return (
    <div className="flex h-6 items-center justify-between gap-3">
      <dt className="text-ink-soft">{label}</dt>
      <dd data-testid={testId}>{children}</dd>
    </div>
  );
}

function PayButton({
  ready,
  busy,
  label,
  onPay,
}: {
  ready: boolean;
  busy: boolean;
  label: string;
  onPay(): void;
}) {
  const armed = useArmed() && ready;
  return (
    <Button
      block
      disabled={!armed}
      loading={busy}
      data-testid="mini-app-pay"
      onClick={() => armed && !busy && onPay()}
    >
      {label}
    </Button>
  );
}
