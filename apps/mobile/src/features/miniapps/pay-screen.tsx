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
import { useTranslation } from "react-i18next";
import { Linking, Text, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, LoadFailed, Page, Skeleton } from "#/components/page";
import { FormError } from "#/components/text-field";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { dev, paymentClient } from "./api";
import { PaymentQuestion } from "./payment-sheet";

const NS = "wallet";

/**
 * `/pay/<id>`: the web's `PayPage`. An application sent the person here with a payment it asked for;
 * they see who asks and what for, as in a mini app's sheet, and pay or not. Then the phone opens the
 * address the server returned, which the application registered.
 */
export function PayScreen({ id }: { id: string }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const me = useMe()?.user?.id;
  const options = paymentQuery(paymentClient, id);
  const read = useQuery(options);
  const [answering, setAnswering] = useState<"pay" | "decline">();
  const [error, setError] = useState<unknown>();
  const [stuck, setStuck] = useState(false);

  const leaveFor = (url: string) =>
    Linking.openURL(url).then(
      () => setStuck(false),
      () => setStuck(true),
    );

  /** The person pressed a button: tell the server, then go where it says. */
  const answer = async (choice: "pay" | "decline") => {
    setAnswering(choice);
    setError(undefined);
    try {
      const answered = await asAccount(async (account) => {
        const payments = account.api.service(dev.AppPaymentService);
        const { payment, redirectUrl } =
          choice === "pay"
            ? await payments.confirmAppPayment({ id })
            : await payments.declineAppPayment({ id });
        return { payment, redirectUrl };
      });
      // Another account is in front now: this screen is that one's no more.
      if (!answered) return;
      const { payment, redirectUrl } = answered;
      if (choice === "pay") rereadCoins(queryClient);
      queryClient.setQueryData(options.queryKey, (before) =>
        before ? { ...before, payment, redirectUrl } : before,
      );
      if (redirectUrl) await leaveFor(redirectUrl);
    } catch (failed) {
      if (isOver(failed)) await read.refetch();
      else setError(failed);
    } finally {
      setAnswering(undefined);
    }
  };

  const content = () => {
    if (read.isPending) return <Skeleton className="h-96 w-full" />;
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
    if (read.isError || !read.data.payment)
      return <LoadFailed error={read.error} namespace={NS} retry={() => void read.refetch()} />;
    const { payment, app, redirectHost, redirectUrl } = read.data;
    const outcome = outcomeOf(payment);
    if (outcome)
      return (
        <View testID={`pay-${outcome}`}>
          <EmptyState
            emoji={EMOJI[outcome]}
            title={t(`appPayment.page.outcome.${outcome}`)}
            body={redirectUrl ? undefined : t("appPayment.page.done")}
            action={
              redirectUrl ? (
                <Button testID="pay-to-app" onPress={() => void leaveFor(redirectUrl)}>
                  {t("appPayment.page.toApp")}
                </Button>
              ) : undefined
            }
          />
          <FormError>{stuck ? t("appPayment.page.badRedirect") : undefined}</FormError>
        </View>
      );
    return (
      <PaymentQuestion
        app={{ icon: app?.icon, name: payment.appName, developer: payment.developer }}
        paying={{ payment, confirming: answering === "pay", error }}
        declining={answering === "decline"}
        after={redirectHost ? t("appPayment.page.redirectHost", { host: redirectHost }) : undefined}
        onPay={() => void answer("pay")}
        onClose={() => void answer("decline")}
        frame={({ title, lead, body, buttons }) => (
          <View className="gap-3">
            <View>
              <Text accessibilityRole="header" className="text-xl font-black text-ink">
                {title}
              </Text>
              <Text className="text-sm leading-5 text-ink-soft">{lead}</Text>
            </View>
            {body}
            {buttons}
          </View>
        )}
      />
    );
  };
  return <Page testID="pay-screen">{content()}</Page>;
}

const EMOJI: Record<PaymentOutcome, string> = {
  paid: "🎉",
  declined: "🙅",
  expired: "⌛",
  refunded: "↩️",
};
