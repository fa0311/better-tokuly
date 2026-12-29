import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { Coins } from "#/components/ui/coins";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Fact, Facts } from "#/components/ui/facts";
import { FormError } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Skeleton } from "#/components/ui/page";
import { useErrorWords } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { dev, keys, nextCursorOf, PAGE_SIZE, paymentClient } from "./api";
import { When } from "./parts";

/**
 * What people paid this application, newest first, and the way to give one back. A payer is only the
 * ID the application itself knows them by: the server tells its owner no more of who paid. A trial of
 * the owner's own is among them, marked.
 */
export function AppPayments({ appId }: { appId: string }) {
  const { t } = useTranslation("dev");
  const errorWords = useErrorWords();
  const queryClient = useQueryClient();
  const queryKey = keys.appPayments(appId);
  const payments = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) =>
      paymentClient().listAppPayments({ appId, page: { cursor: pageParam, limit: PAGE_SIZE } }),
    initialPageParam: "",
    getNextPageParam: nextCursorOf,
  });
  /** The one to give back: still there while the question closes. */
  const [chosen, setChosen] = useState<dev.AppPayment>();
  const [asking, setAsking] = useState(false);
  const refund = useMutation({
    mutationFn: (id: string) => paymentClient().refundAppPayment({ id }),
    onSuccess: ({ payment }) => {
      if (payment)
        queryClient.setQueryData<InfiniteData<dev.ListAppPaymentsResponse>>(
          queryKey,
          (data) =>
            data && {
              ...data,
              pages: data.pages.map((page) => ({
                ...page,
                payments: page.payments.map((row) => (row.id === payment.id ? payment : row)),
              })),
            },
        );
      toast.success(t("payments.refunded"));
      setAsking(false);
    },
  });

  if (notRead(payments))
    return (
      <NotRead compact query={payments} namespace="dev" loading={<Skeleton className="h-24" />} />
    );
  const rows = payments.data.pages.flatMap((page) => page.payments);
  if (rows.length === 0) return <Notice>{t("payments.none")}</Notice>;
  return (
    <Card className="p-2">
      <ul className="divide-y-2 divide-line" data-testid="app-payments">
        {rows.map((payment) => (
          <li key={payment.id} className="px-3 py-3" data-testid={`app-payment-${payment.id}`}>
            <div className="flex min-h-9 items-center gap-3">
              <p className="min-w-0 flex-1 font-bold break-words">{payment.title}</p>
              <Coins amount={payment.amount} />
              {payment.trial && <Chip>{t("payments.trial")}</Chip>}
              {payment.state === dev.AppPaymentState.REFUNDED ? (
                <Chip>{t("payments.state.refunded")}</Chip>
              ) : (
                <Chip>{t("payments.state.paid")}</Chip>
              )}
            </div>
            <Facts>
              <Fact label={t("payments.when")}>
                <When at={payment.paidAt} />
              </Fact>
              {payment.refundedAt && (
                <Fact label={t("payments.refundedAt")}>
                  <When at={payment.refundedAt} />
                </Fact>
              )}
              <Fact label={t("payments.net")}>
                <Coins amount={payment.net} size="sm" />
              </Fact>
              {payment.reference && (
                <Fact label={t("payments.reference")}>
                  <span className="font-mono break-all">{payment.reference}</span>
                </Fact>
              )}
              <Fact label={t("payments.payer")}>
                <span className="font-mono break-all">{payment.appUserId}</span>
              </Fact>
            </Facts>
            {payment.state === dev.AppPaymentState.PAID && (
              <Button
                size="sm"
                variant="secondary"
                className="mt-1"
                onClick={() => {
                  refund.reset();
                  setChosen(payment);
                  setAsking(true);
                }}
              >
                {t("payments.refund")}
              </Button>
            )}
          </li>
        ))}
      </ul>
      <LoadMore query={payments} />
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t("payments.refundTitle")}
        description={t(chosen?.trial ? "payments.trialRefundBody" : "payments.refundBody")}
        confirmLabel={t("payments.refund")}
        danger
        loading={refund.isPending}
        onConfirm={() => chosen && !refund.isPending && refund.mutate(chosen.id)}
      >
        {chosen && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-4 font-bold">
              <p className="min-w-0 flex-1 break-words">{chosen.title}</p>
              <Coins amount={chosen.amount} />
            </div>
            <FormError
              error={refund.error && errorWords.message(refund.error, { namespace: "dev" })}
              data-testid="app-payment-refund-problem"
            />
          </div>
        )}
      </ConfirmDialog>
    </Card>
  );
}
