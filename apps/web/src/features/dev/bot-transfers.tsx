import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { notThere } from "@tokuly/api";
import { requiredRule } from "@tokuly/core/text-rules";
import { ArrowRightLeft } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { DecisionPlace, useDecided } from "#/components/decided";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { sentFields, showRefusal, useAppForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { NotRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Row } from "#/components/ui/row";
import { useAccountTimeZone } from "#/lib/account-time";
import { profileClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { botClient, type dev, keys } from "./api";
import { formatDateTime, Section } from "./parts";

const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "dev" }));

/** The open offers to hand a bot over, made by and to the caller. */
export function useBotTransfers() {
  return useQuery({
    queryKey: keys.botTransfers,
    queryFn: () => botClient().listBotTransfers({}),
  });
}

function useRefresh() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: keys.botTransfers });
    await queryClient.invalidateQueries({ queryKey: keys.bots });
  };
}

/** Withdraws (the offerer) or declines (the receiver) an offer. */
function useCancel(
  done: string,
  offers?: Pick<ReturnType<typeof useDecided<dev.BotTransfer>>, "hold" | "decide">,
) {
  const { t } = useTranslation("dev");
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (transfer: dev.BotTransfer) => {
      const answer = botClient().cancelBotTransfer({ transferId: transfer.id });
      return offers ? offers.hold(answer, transfer) : answer;
    },
    onSuccess: async (_, transfer) => {
      offers?.decide(transfer, t(done));
      toast.success(t(done));
      await refresh();
    },
    onError,
  });
}

/**
 * On the bots screen: bots offered to the caller (accept or decline) and
 * the caller's offers still waiting for an answer (withdraw). Nothing when
 * there are none.
 */
export function BotTransferInbox() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("dev");
  const navigate = useNavigate();
  const zone = useAccountTimeZone();
  const refresh = useRefresh();
  const transfers = useBotTransfers();
  const incoming = useDecided(transfers.data?.incoming ?? [], ({ id }) => id);
  const outgoing = useDecided(transfers.data?.outgoing ?? [], ({ id }) => id);
  const accept = useMutation({
    mutationFn: (transfer: dev.BotTransfer) =>
      incoming.hold(botClient().acceptBotTransfer({ transferId: transfer.id }), transfer),
    onSuccess: async (response, transfer) => {
      incoming.decide(transfer, t("bots.transfer.accepted"));
      toast.success(t("bots.transfer.accepted"));
      await refresh();
      const botId = response.bot?.user?.id;
      if (botId) await navigate({ to: "/developers/bots/$botId", params: { botId } });
    },
    onError,
  });
  const decline = useCancel("bots.transfer.declined", incoming);
  const withdraw = useCancel("bots.transfer.withdrawn", outgoing);
  if (transfers.isPending) return <Held />;
  if (transfers.isLoadingError) return <NotRead compact query={transfers} namespace="dev" />;
  if (incoming.rows.length === 0 && outgoing.rows.length === 0) return null;

  const row = (transfer: dev.BotTransfer, text: string, actions: ReactNode) => (
    <li
      key={transfer.id}
      data-testid="bot-transfer"
      className="flex flex-col md:flex-row md:items-center"
    >
      <Row
        leading={<Avatar user={transfer.bot} />}
        title={text}
        whole
        className="min-w-0 md:flex-1"
        note={t("bots.transfer.until", {
          date: formatDateTime(i18n.language, transfer.expiresAt, zone),
        })}
      />
      {/* On a phone under the words: beside two buttons they have room for a few letters. */}
      <div className="px-3 pb-2.5 pl-[4.25rem] md:pb-0 md:pl-0">{actions}</div>
    </li>
  );
  return (
    <>
      {incoming.rows.length > 0 && (
        <Section title={t("bots.transfer.incoming")} className="mb-6">
          <Notice className="mb-3">{t("bots.transfer.inheritsAccept")}</Notice>
          <Card className="p-1">
            <ul className="divide-y-2 divide-line">
              {incoming.rows.map((transfer) =>
                row(
                  transfer,
                  t("bots.transfer.incomingRow", {
                    from: nameOf({ user: transfer.from }),
                    bot: nameOf({ user: transfer.bot }),
                  }),
                  <DecisionPlace said={incoming.saidOf(transfer)} className="text-sm">
                    <span className="flex gap-1">
                      <Button
                        size="sm"
                        loading={accept.isPending && accept.variables?.id === transfer.id}
                        onClick={() => accept.mutate(transfer)}
                      >
                        {t("bots.transfer.accept")}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={decline.isPending && decline.variables?.id === transfer.id}
                        onClick={() => decline.mutate(transfer)}
                      >
                        {t("bots.transfer.decline")}
                      </Button>
                    </span>
                  </DecisionPlace>,
                ),
              )}
            </ul>
          </Card>
        </Section>
      )}
      {outgoing.rows.length > 0 && (
        <Section title={t("bots.transfer.outgoing")} className="mb-6">
          <Card className="p-1">
            <ul className="divide-y-2 divide-line">
              {outgoing.rows.map((transfer) =>
                row(
                  transfer,
                  t("bots.transfer.outgoingRow", {
                    bot: nameOf({ user: transfer.bot }),
                    to: nameOf({ user: transfer.to }),
                  }),
                  <DecisionPlace said={outgoing.saidOf(transfer)} className="text-sm">
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={withdraw.isPending && withdraw.variables?.id === transfer.id}
                      onClick={() => withdraw.mutate(transfer)}
                    >
                      {t("bots.transfer.withdraw")}
                    </Button>
                  </DecisionPlace>,
                ),
              )}
            </ul>
          </Card>
        </Section>
      )}
    </>
  );
}

/** On a bot's page: offer it to someone by their handle, or see (and withdraw) the open offer. */
export function HandOverSection({ bot }: { bot: dev.Bot }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("dev");
  const refresh = useRefresh();
  const botId = bot.user?.id ?? "";
  // Unread is quiet: a second offer of a bot already offered is refused with its reason.
  const transfers = useBotTransfers();
  const open = transfers.data?.outgoing.find((transfer) => transfer.bot?.id === botId);
  const withdraw = useCancel("bots.transfer.withdrawn");
  const form = useAppForm({
    defaultValues: { handle: "" },
    onSubmit: async ({ value, formApi }) => {
      const handle = value.handle.trim().replace(/^@/, "");
      try {
        // A handle nobody has reads as someone this bot cannot go to, like the server's answer.
        const person = await profileClient()
          .getProfile({ by: { case: "handle", value: handle } })
          .catch((error) => {
            if (!notThere(error)) throw error;
          });
        await botClient().offerBotTransfer({ botId, userId: person?.profile?.user?.id ?? "" });
      } catch (error) {
        return showRefusal(formApi, error, { RECIPIENT_NOT_FOUND: "handle" }, "dev");
      }
      sentFields(formApi, value, ["handle"]);
      toast.success(t("bots.transfer.sent"));
      await refresh();
    },
  });

  return (
    <Section title={t("bots.transfer.title")}>
      <Card className="flex flex-col gap-3 p-4">
        <p className="text-sm leading-relaxed text-ink-soft">{t("bots.transfer.lead")}</p>
        <Notice>{t("bots.transfer.inheritsOffer")}</Notice>
        {open ? (
          <div className="flex flex-wrap items-center gap-3" data-testid="bot-transfer-pending">
            <p className="min-w-0 flex-1 basis-48 text-sm font-bold">
              {t("bots.transfer.pending", { to: nameOf({ user: open.to }) })}
            </p>
            <Button
              size="sm"
              variant="secondary"
              loading={withdraw.isPending}
              onClick={() => withdraw.mutate(open)}
            >
              {t("bots.transfer.withdraw")}
            </Button>
          </div>
        ) : (
          <form.AppForm>
            <form.Form className="flex flex-col gap-3">
              <form.AppField
                name="handle"
                validators={{ onChange: requiredRule("RECIPIENT_NOT_FOUND") }}
              >
                {(field) => (
                  <field.TextField
                    kind="handle"
                    namespace="dev"
                    label={t("bots.transfer.to")}
                    hint={t("bots.transfer.toHint")}
                    maxLength={25}
                  />
                )}
              </form.AppField>
              <form.Subscribe selector={(state) => state.values.handle.trim() === ""}>
                {(empty) => (
                  <form.SubmitButton
                    variant="secondary"
                    icon={<ArrowRightLeft className="size-4" />}
                    disabled={empty || bot.suspended}
                  >
                    {t("bots.transfer.send")}
                  </form.SubmitButton>
                )}
              </form.Subscribe>
            </form.Form>
          </form.AppForm>
        )}
      </Card>
    </Section>
  );
}
