import type { Timestamp } from "@bufbuild/protobuf/wkt";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { shownName } from "@tokuly/core/hosts";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { Dialog } from "#/components/ui/dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Skeleton } from "#/components/ui/page";
import { SteadyText } from "#/components/ui/steady-text";
import { useAccountTimeZone } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { appClient, dev, keys, nextCursorOf, PAGE_SIZE, webhookClient } from "./api";
import { formatDateTime } from "./parts";
import { CodeBlock } from "./reference/code-block";
import { WEBHOOK_CHALLENGE_EXAMPLE } from "./reference/examples";

/** What asking an endpoint came to: how it answered, or why nothing was sent. */
interface Challenged {
  result: dev.WebhookChallengeResult;
  attempt?: dev.DeliveryAttempt | undefined;
  /** When another can be asked for, if nothing was sent for a limit. */
  retryAt?: Timestamp | undefined;
}

/** Why an attempt is there without an answer, in one line; what the server says where nothing better is known. */
export function useAttemptText() {
  const { t } = useTranslation("dev");
  return (attempt: dev.DeliveryAttempt): string => {
    if (attempt.overBudget !== dev.WebhookBudget.UNSPECIFIED)
      return t(`webhooks.overBudget.${attempt.overBudget}`);
    return attempt.statusCode > 0 ? `HTTP ${attempt.statusCode}` : attempt.error;
  };
}

/**
 * Whether a host has said that it wants webhooks. One that has not is nothing to mention where
 * that changes nothing: its room stays empty, for when it has.
 */
function HostChip({ proved, matters }: { proved: boolean; matters: boolean }) {
  const { t } = useTranslation("dev");
  const [yes, no] = [t("webhooks.host.proved"), t("webhooks.host.notProved")];
  return (
    <Chip
      className={cn(
        "shrink-0 text-[#17122b]",
        proved ? "bg-lime" : "bg-sun",
        !proved && !matters && "invisible",
      )}
    >
      <SteadyText others={[yes, no]}>{proved ? yes : no}</SteadyText>
    </Chip>
  );
}

/**
 * A host, whether it is proved, and the button that asks it. The answer comes in a dialog, over
 * everything: nothing on the page moves for it.
 */
function HostRow({
  host,
  proved,
  matters,
  note,
  hint,
  ask,
}: {
  /** In ASCII, as the server has it. */
  host: string;
  proved: boolean;
  /** Whether this server limits what goes to a host that is not proved. */
  matters: boolean;
  note?: string;
  /** What else may be the reason when the host is not proved, whatever it answered. */
  hint?: string;
  ask(): Promise<Challenged>;
}) {
  const { t } = useTranslation("dev");
  const [open, setOpen] = useState(false);
  const challenge = useMutation({
    mutationFn: ask,
    onSuccess: () => setOpen(true),
    onError: (error) => toast.error(errorMessage(error, { namespace: "dev" })),
  });
  const passed = challenge.data?.result === dev.WebhookChallengeResult.PASSED;
  const limited = challenge.data?.result === dev.WebhookChallengeResult.OVER_BUDGET;
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1 basis-40">
          <p className="font-mono text-sm font-bold break-all">{shownName(host)}</p>
          {note && <p className="text-xs text-ink-soft">{note}</p>}
        </div>
        <HostChip proved={proved} matters={matters} />
        <Button
          size="sm"
          variant="secondary"
          loading={challenge.isPending}
          onClick={() => challenge.mutate()}
        >
          {t("webhooks.host.check")}
        </Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={t(
          passed
            ? "webhooks.host.passedTitle"
            : limited
              ? "webhooks.host.limitedTitle"
              : "webhooks.host.failedTitle",
        )}
        footer={
          passed || limited ? (
            <Button onClick={() => setOpen(false)}>{t("webhooks.host.done")}</Button>
          ) : (
            <Button loading={challenge.isPending} onClick={() => challenge.mutate()}>
              {t("webhooks.host.again")}
            </Button>
          )
        }
      >
        {challenge.data && <Outcome {...challenge.data} matters={matters} hint={hint} />}
      </Dialog>
    </>
  );
}

/** What a host that is not proved may have done. */
const FAILURES = [
  dev.WebhookChallengeResult.NO_ANSWER,
  dev.WebhookChallengeResult.STATUS_NOT_OK,
  dev.WebhookChallengeResult.HEADER_MISSING,
  dev.WebhookChallengeResult.HEADER_WRONG,
] as const;

/**
 * What came of asking, and what to do about it. Asked again, a host may fail in another way: every
 * way takes the same room, so what is under it stays.
 */
function Outcome({
  result,
  attempt,
  retryAt,
  matters,
  hint,
}: Challenged & { matters: boolean; hint?: string | undefined }) {
  const { t, i18n } = useTranslation("dev");
  const attemptText = useAttemptText();
  const zone = useAccountTimeZone();
  if (result === dev.WebhookChallengeResult.PASSED)
    return (
      <p className="text-sm leading-relaxed">
        {t(matters ? "webhooks.host.results.1" : "webhooks.host.passedUnlimited")}
      </p>
    );
  if (result === dev.WebhookChallengeResult.OVER_BUDGET)
    return (
      <p className="text-sm leading-relaxed" role="status">
        {t(`webhooks.host.limited.${attempt?.overBudget || dev.WebhookBudget.HOST}`, {
          at: formatDateTime(i18n.language, retryAt, zone),
        })}
      </p>
    );
  return (
    <div className="flex flex-col gap-4" role="status">
      <Notice tone="danger">
        <p className="mb-1 min-h-4 font-mono text-xs break-words">
          {attempt && attemptText(attempt)}
        </p>
        <SteadyText others={FAILURES.map((failure) => t(`webhooks.host.results.${failure}`))}>
          {t(`webhooks.host.results.${result || dev.WebhookChallengeResult.NO_ANSWER}`)}
        </SteadyText>
      </Notice>
      <p className="text-sm leading-relaxed text-ink-soft">{t("webhooks.host.how")}</p>
      {hint && <p className="text-sm leading-relaxed text-ink-soft">{hint}</p>}
      <CodeBlock
        code={WEBHOOK_CHALLENGE_EXAMPLE}
        language="ts"
        label="receive.ts"
        maxHeight="max-h-72"
      />
    </div>
  );
}

/** What a proof is for, with the way to how it is given. `others`: what else the text may become. */
function HostLead({ text, others = [] }: { text: string; others?: readonly string[] }) {
  const { t } = useTranslation("dev");
  return (
    <p className="text-sm leading-relaxed text-ink-soft">
      <SteadyText others={others}>{text}</SteadyText>
      <Link
        to="/docs/api"
        hash="webhook-host"
        className="font-bold text-brand underline-offset-2 hover:underline"
      >
        {t("webhooks.host.howLink")}
      </Link>
    </p>
  );
}

/** Where one webhook goes, and whether that host wants what is sent. */
export function WebhookHost({
  webhook,
  onAsked,
}: {
  webhook: dev.Webhook;
  onAsked(webhook: dev.Webhook | undefined): void;
}) {
  const { t } = useTranslation("dev");
  const proved = webhook.hostProvedAt !== undefined;
  const [yes, no] = [t("webhooks.host.provedLead"), t("webhooks.host.notProvedLead")];
  return (
    <Card className="flex flex-col gap-3 p-4">
      <HostRow
        host={new URL(webhook.url).hostname}
        proved={proved}
        matters={webhook.unprovedHostsLimited}
        ask={async () => {
          const answer = await webhookClient().proveWebhookHost({ webhookId: webhook.id });
          onAsked(answer.webhook);
          return answer;
        }}
      />
      {webhook.unprovedHostsLimited ? (
        <HostLead text={proved ? yes : no} others={[yes, no]} />
      ) : (
        <HostLead text={t("webhooks.host.unlimitedLead")} />
      )}
    </Card>
  );
}

/** The hosts an application sends to for everybody who allowed it. */
export function AppWebhookHosts({ appId, disabled }: { appId: string; disabled: boolean }) {
  const { t } = useTranslation("dev");
  const queryClient = useQueryClient();
  const hosts = useInfiniteQuery({
    queryKey: keys.appWebhookHosts(appId),
    queryFn: ({ pageParam }) =>
      appClient().listAppWebhookHosts({ appId, page: { cursor: pageParam, limit: PAGE_SIZE } }),
    initialPageParam: "",
    getNextPageParam: nextCursorOf,
  });
  if (notRead(hosts))
    return (
      <NotRead
        compact
        query={hosts}
        namespace="dev"
        loading={
          <Held>
            <Skeleton className="h-24" />
          </Held>
        }
      />
    );
  const rows = hosts.data.pages.flatMap((page) => page.hosts);
  if (rows.length === 0) return <Notice>{t("webhooks.host.none")}</Notice>;
  return (
    <Card className="flex flex-col gap-3 p-4">
      <HostLead
        text={t(
          rows.some((row) => row.unprovedHostsLimited)
            ? "webhooks.host.appLead"
            : "webhooks.host.unlimitedLead",
        )}
      />
      <ul className="flex flex-col divide-y-2 divide-line" aria-label={t("webhooks.host.title")}>
        {rows.map((row) => (
          <li key={row.host} className="py-3 first:pt-0 last:pb-0">
            {disabled ? (
              <p className="font-mono text-sm break-all">{shownName(row.host)}</p>
            ) : (
              <HostRow
                host={row.host}
                proved={row.provedAt !== undefined}
                matters={row.unprovedHostsLimited}
                note={t("webhooks.host.count", { count: row.webhookCount })}
                hint={t("webhooks.host.ownWebhook")}
                ask={async () => {
                  const answer = await appClient().proveAppWebhookHost({ appId, host: row.host });
                  void queryClient.invalidateQueries({ queryKey: keys.appWebhookHosts(appId) });
                  return answer;
                }}
              />
            )}
          </li>
        ))}
      </ul>
      <LoadMore query={hosts} />
    </Card>
  );
}
