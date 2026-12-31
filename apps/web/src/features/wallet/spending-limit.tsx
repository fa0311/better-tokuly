import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { wallet } from "@tokuly/api";
import { typedDigits } from "@tokuly/core/format";
import {
  formatYen,
  limitAnswered,
  limitPresets,
  limitSummary,
  limitTone,
  ownLimitProblem,
  resetDay,
  usedShare,
  walletQueries,
} from "@tokuly/core/wallet";
import { WALLET_ANSWERS } from "@tokuly/core/wallet/answers";
import { OWN_LIMIT_FIELD_OF_REASON, ownLimitRule } from "@tokuly/core/wallet/rules";
import { ShieldCheck } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { useLeaveGuard } from "#/components/leave-guard";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Page, Skeleton } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { Row } from "#/components/ui/row";
import { SteadyText } from "#/components/ui/steady-text";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { walletClient } from "./api";

/** The monthly spending limit and this month's spending, as the server has them. */
export function useSpendingLimit() {
  return useQuery(walletQueries.spendingLimit(walletClient));
}

/**
 * What is left of the month's limit, with the way to change it. On the
 * wallet's front page and above the coin shop.
 */
export function SpendingLimitBanner({ className }: { className?: string }) {
  const { t, i18n } = useTranslation("wallet");
  const query = useSpendingLimit();
  const limit = query.data;
  // The banner of someone who set no limit, so the cards under it do not move when it comes.
  if (notRead(query) || !limit)
    return (
      <div className={className}>
        <NotRead
          query={query}
          namespace="wallet"
          compact
          loading={
            <Held>
              <Skeleton className="rounded-card border-[2.5px] border-transparent p-3 pr-24">
                <span className="block min-h-5 text-sm font-black">{t("limit.none")}</span>
                <span className="block text-xs font-bold">{t("limit.change")}</span>
              </Skeleton>
            </Held>
          }
        />
      </div>
    );
  const line = limitSummary(limit, i18n.language);
  return (
    <Row
      card
      link={{ to: "/wallet/limit" }}
      data-testid="spending-limit-banner"
      className={cn(line.key === "limit.reached" && "bg-sun text-[#17122b]", className)}
      leading={
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-lime text-[#17122b]">
          <ShieldCheck className="size-5" />
        </span>
      }
      title={t(line.key, line.values)}
      whole
      below={<span className="text-xs font-bold text-brand-strong">{t("limit.change")}</span>}
    />
  );
}

/** `/wallet/limit`: this month's spending against the limit, and choosing one's own. */
export function SpendingLimitScreen() {
  const { t } = useTranslation(["wallet", "common"]);
  const query = useSpendingLimit();
  const limit = query.data;
  return (
    <Page title={t("limit.title")} back="/wallet">
      {notRead(query) || !limit ? (
        <NotRead
          query={query}
          namespace="wallet"
          loading={
            <Held>
              <Skeleton className="h-48 rounded-card" />
            </Held>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          <ThisMonth limit={limit} />
          <ChooseLimit limit={limit} />
        </div>
      )}
    </Page>
  );
}

function ThisMonth({ limit }: { limit: wallet.SpendingLimit }) {
  const { t, i18n } = useTranslation("wallet");
  const share = usedShare(limit);
  const line = limitSummary(limit, i18n.language);
  const date = resetDay(limit, i18n.language);
  const limited = share !== null && limit.limitYen !== undefined;
  // Whatever is chosen below, this card stays as high as it is: the amounts stay under the finger.
  return (
    <Card className="flex flex-col gap-3 p-5">
      <Heading data-testid="spending-limit-summary">
        <SteadyText
          others={[
            t("limit.none"),
            t("limit.reached", { date }),
            t("limit.remaining", { amount: formatYen(30_000n, i18n.language) }),
          ]}
        >
          {t(line.key, line.values)}
        </SteadyText>
      </Heading>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-bold text-ink-soft">{t("limit.spent")}</span>
        <span className="text-2xl font-black tabular-nums">
          {formatYen(limit.spentYen, i18n.language)}
        </span>
      </div>
      <div inert={!limited} className={cn("flex flex-col gap-3", !limited && "invisible")}>
        <ProgressBar tone={limitTone(share ?? 0)} value={share ?? 0} label={t("limit.spent")} />
        <div className="flex justify-between text-xs font-bold text-ink-soft">
          <span>{t("limit.of", { amount: formatYen(limit.limitYen ?? 0n, i18n.language) })}</span>
          <span>{t("limit.resets", { date })}</span>
        </div>
      </div>
      {limit.ceilingYen !== undefined && (
        <Notice>
          {t("limit.ceiling", { amount: formatYen(limit.ceilingYen, i18n.language) })}
        </Notice>
      )}
      <p className="text-xs text-ink-faint">{t("limit.counts")}</p>
    </Card>
  );
}

/** One-tap amounts, any amount typed in, and (from 18) no limit at all. */
function ChooseLimit({ limit }: { limit: wallet.SpendingLimit }) {
  const { t, i18n } = useTranslation(["wallet", "common"]);
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (limitYen: bigint | null) =>
      walletClient().setSpendingLimit({ limitYen: limitYen ?? undefined }),
    onSuccess: (response, limitYen) => {
      limitAnswered(queryClient, response);
      say(WALLET_ANSWERS, limitYen === null ? "limit.cleared" : "limit.saved", {
        amount: limitYen === null ? undefined : formatYen(limitYen, i18n.language),
      });
    },
  });
  /** Where the focus goes when the button pressed for the limit is off after it. */
  const own = useRef<HTMLParagraphElement>(null);
  const toOwn = () => own.current?.focus({ preventScroll: true });
  /** A limit chosen with one press. */
  const choose = (limitYen: bigint | null) =>
    save.mutate(limitYen, {
      onSuccess: () => limitYen === null && toOwn(),
      onError: (error) => toast.error(errorMessage(error, { namespace: "wallet" })),
    });
  const form = useAppForm({
    defaultValues: { amount: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(BigInt(value.amount));
        formApi.reset();
        toOwn();
      } catch (error) {
        showRefusal(formApi, error, OWN_LIMIT_FIELD_OF_REASON, "wallet");
      }
    },
  });

  const guard = useLeaveGuard(useStore(form.store, (state) => state.values.amount !== ""));
  const mayGoWithout = ownLimitProblem(limit, null) === null;

  return (
    <section>
      {guard.question}
      <Heading level={4}>{t("limit.choose")}</Heading>
      <Card className="mt-1 flex flex-col gap-4 p-4">
        <p ref={own} tabIndex={-1} className="text-sm font-bold outline-none">
          {t("limit.own")}:{" "}
          <span data-testid="spending-limit-own">
            {limit.ownLimitYen === undefined
              ? t("limit.unlimited")
              : formatYen(limit.ownLimitYen, i18n.language)}
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          {limitPresets(limit).map((preset) => (
            <Button
              key={preset.toString()}
              variant={limit.ownLimitYen === preset ? "primary" : "secondary"}
              size="sm"
              loading={save.isPending && save.variables === preset}
              disabled={save.isPending && save.variables !== preset}
              onClick={() => choose(preset)}
            >
              {formatYen(preset, i18n.language)}
            </Button>
          ))}
        </div>
        <form.AppForm>
          <form.Form>
            <FieldRow>
              <form.AppField name="amount" validators={{ onChange: ownLimitRule(limit) }}>
                {(field) => (
                  <field.TextField
                    kind="whole"
                    namespace="wallet"
                    label={t("limit.custom")}
                    live
                    className="flex-1"
                    input={typedDigits}
                  />
                )}
              </form.AppField>

              <form.Subscribe
                selector={(state) =>
                  state.values.amount === "" || (save.isPending && !state.isSubmitting)
                }
              >
                {(off) => <form.SubmitButton disabled={off}>{t("limit.save")}</form.SubmitButton>}
              </form.Subscribe>
            </FieldRow>
          </form.Form>
        </form.AppForm>
        {/* Off while there is none: it keeps its place, so that lifting the limit moves nothing. */}
        {mayGoWithout && (
          <Button
            variant="ghost"
            className="self-start"
            loading={save.isPending && save.variables === null}
            disabled={
              limit.ownLimitYen === undefined || (save.isPending && save.variables !== null)
            }
            onClick={() => choose(null)}
          >
            {t("limit.clear")}
          </Button>
        )}
      </Card>
    </section>
  );
}
