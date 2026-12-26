import { useQuery, useQueryClient } from "@tanstack/react-query";
import { errorReason } from "@tokuly/api";
import {
  asksAnother,
  isOver,
  outcomeOf,
  type PaymentOutcome,
  paymentQuery,
} from "@tokuly/core/miniapps";
import { rereadCoins } from "@tokuly/core/wallet";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { FormError } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { OAuthPage } from "#/features/dev/oauth/parts";
import { leaveFor } from "#/features/dev/oauth/redirect";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { paymentClient } from "./api";
import { PaymentQuestion } from "./payment-sheet";

const NS = "wallet";

/**
 * `/pay/<id>`: an application sends the browser here with a payment it asked for; the person sees who
 * asks and what for, as in a mini app's sheet (`PaymentQuestion`), and pays or not.
 *
 * It keeps the rules of the consent screen (`ConsentScreen`): nothing in the address answers for the
 * person, it leaves only for the address the server returns, which the application registered, and only
 * after a press here, and it does not render inside a frame.
 */
export function PayPage({ id }: { id: string }) {
  const { t } = useTranslation(NS);
  return (
    <OAuthPage
      title={t("appPayment.page.title")}
      returnTo={`/pay/${id}`}
      words={{ signIn: t("appPayment.page.signIn"), framed: t("appPayment.page.framed") }}
    >
      <Request id={id} />
    </OAuthPage>
  );
}

function Request({ id }: { id: string }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const me = useMe()?.user?.id;
  const options = paymentQuery(paymentClient, id);
  const read = useQuery(options);
  const [answering, setAnswering] = useState<"pay" | "decline">();
  const [error, setError] = useState<unknown>();
  const [leaving, setLeaving] = useState(false);

  /** The person pressed a button: tell the server, then go where it says. */
  const answer = async (choice: "pay" | "decline") => {
    setAnswering(choice);
    setError(undefined);
    try {
      const { payment, redirectUrl } =
        choice === "pay"
          ? await paymentClient().confirmAppPayment({ id })
          : await paymentClient().declineAppPayment({ id });
      if (choice === "pay") rereadCoins(queryClient);
      queryClient.setQueryData(options.queryKey, (before) =>
        before ? { ...before, payment, redirectUrl } : before,
      );
      if (redirectUrl) setLeaving(leaveFor(redirectUrl));
    } catch (failed) {
      if (isOver(failed)) await read.refetch();
      else setError(failed);
    } finally {
      setAnswering(undefined);
    }
  };

  if (read.isPending)
    return (
      <Held>
        <Skeleton className="h-96" />
      </Held>
    );
  if (
    errorReason(read.error) === "PAYMENT_NOT_FOUND" ||
    (read.data?.payment && asksAnother(read.data.payment, me))
  )
    return (
      <EmptyState
        emoji="🤔"
        title={t("PAYMENT_NOT_FOUND", { ns: "errors" })}
        body={t("appPayment.page.notFound")}
      />
    );
  if (readFailed(read) || !read.data?.payment)
    return <LoadFailed error={read.error} retry={() => void read.refetch()} />;

  const { payment, app, redirectHost, redirectUrl } = read.data;
  const outcome = outcomeOf(payment);
  if (outcome) return <Outcome outcome={outcome} redirectUrl={redirectUrl} leaving={leaving} />;
  return (
    <PaymentQuestion
      app={{ icon: app?.icon, name: payment.appName, developer: payment.developer }}
      paying={{ payment, confirming: answering === "pay", error }}
      declining={answering === "decline"}
      after={redirectHost ? t("appPayment.page.redirectHost", { host: redirectHost }) : undefined}
      onPay={() => void answer("pay")}
      onClose={() => void answer("decline")}
      frame={({ title, lead, body, buttons }) => (
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="text-lg font-black">{title}</h2>
            <p className="text-sm text-ink-soft">{lead}</p>
          </div>
          {body}
          {buttons}
        </div>
      )}
    />
  );
}

const EMOJI: Record<PaymentOutcome, string> = {
  paid: "🎉",
  declined: "🙅",
  expired: "⌛",
  refunded: "↩️",
};

/** How it ended, now or before this visit, and the way back to the application. */
function Outcome({
  outcome,
  redirectUrl,
  leaving,
}: {
  outcome: PaymentOutcome;
  redirectUrl: string;
  /** The browser is on its way there. */
  leaving: boolean;
}) {
  const { t } = useTranslation(NS);
  const [refused, setRefused] = useState(false);
  return (
    <div data-testid={`pay-${outcome}`}>
      <EmptyState
        emoji={EMOJI[outcome]}
        title={t(`appPayment.page.outcome.${outcome}`)}
        body={
          leaving
            ? t("appPayment.page.leaving")
            : redirectUrl
              ? undefined
              : t("appPayment.page.done")
        }
        action={
          redirectUrl && (
            <Button onClick={() => setRefused(!leaveFor(redirectUrl))}>
              {t("appPayment.page.toApp")}
            </Button>
          )
        }
      />
      <FormError error={refused ? t("appPayment.page.badRedirect") : undefined} />
    </div>
  );
}
