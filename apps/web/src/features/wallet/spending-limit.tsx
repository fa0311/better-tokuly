import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { wallet } from "@tokuly/api";
import {
  formatMoney,
  limitPresets,
  limitSummary,
  ownLimitProblem,
  resetDay,
  usedShare,
  walletKeys,
  walletQueries,
} from "@tokuly/core/wallet";
import { WALLET_ANSWERS } from "@tokuly/core/wallet/answers";
import { OWN_LIMIT_FIELD_OF_REASON, ownLimitRule } from "@tokuly/core/wallet/rules";
import type { TFunction } from "i18next";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { walletClient } from "./api";
import { SectionTitle } from "./parts";

/** The monthly spending limit and this month's spending, as the server has them. */
export function useSpendingLimit() {
  return useQuery(walletQueries.spendingLimit(walletClient));
}

const yen = (amount: bigint, language: string) => formatMoney(amount, "JPY", language);

/** 「今月はあと ¥1,200 まで使えるよ」 and its siblings (`limitSummary`). */
function line(limit: wallet.SpendingLimit, t: TFunction<"wallet">, language: string): string {
  const { key, values } = limitSummary(limit, language);
  return t(key, values);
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
  const reached = limit.remainingYen !== undefined && limit.remainingYen <= 0n;
  return (
    <Link
      to="/wallet/limit"
      data-testid="spending-limit-banner"
      className={cn(
        "pressable sticker flex items-center gap-3 rounded-card bg-surface p-3",
        reached && "bg-sun text-[#17122b]",
        className,
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-lime text-[#17122b]">
        <ShieldCheck className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black">{line(limit, t, i18n.language)}</span>
        <span className="block text-xs font-bold text-brand-strong">{t("limit.change")}</span>
      </span>
      <ChevronRight className="size-5 shrink-0" />
    </Link>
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
  return (
    <Card className="flex flex-col gap-3 p-5">
      <p className="text-lg font-black" data-testid="spending-limit-summary">
        {line(limit, t, i18n.language)}
      </p>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-bold text-ink-soft">{t("limit.spent")}</span>
        <span className="text-2xl font-black tabular-nums">
          {yen(limit.spentYen, i18n.language)}
        </span>
      </div>
      {share !== null && limit.limitYen !== undefined && (
        <>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(share * 100)}
            className="h-4 overflow-hidden rounded-full border-2 border-ink bg-surface-2"
          >
            <div
              className={cn(
                "h-full",
                share >= 1 ? "bg-coral" : share >= 0.8 ? "bg-sun" : "bg-lime",
              )}
              style={{ width: `${share * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-xs font-bold text-ink-soft">
            <span>{t("limit.of", { amount: yen(limit.limitYen, i18n.language) })}</span>
            <span>{t("limit.resets", { date: resetDay(limit, i18n.language) })}</span>
          </div>
        </>
      )}
      {limit.ceilingYen !== undefined && (
        <p className="rounded-2xl bg-surface-2 p-3 text-sm font-bold">
          {t("limit.ceiling", { amount: yen(limit.ceilingYen, i18n.language) })}
        </p>
      )}
      <p className="text-xs text-ink-faint">{t("limit.counts")}</p>
    </Card>
  );
}

const digitsOnly = (text: string) => text.replace(/\D/g, "");

/** One-tap amounts, any amount typed in, and (from 18) no limit at all. */
function ChooseLimit({ limit }: { limit: wallet.SpendingLimit }) {
  const { t, i18n } = useTranslation(["wallet", "common"]);
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (limitYen: bigint | null) =>
      walletClient().setSpendingLimit({ limitYen: limitYen ?? undefined }),
    onSuccess: (response, limitYen) => {
      if (response.limit) queryClient.setQueryData(walletKeys.spendingLimit, response.limit);
      say(WALLET_ANSWERS, limitYen === null ? "limit.cleared" : "limit.saved", {
        amount: limitYen === null ? undefined : yen(limitYen, i18n.language),
      });
    },
  });
  /** A limit chosen with one press. */
  const choose = (limitYen: bigint | null) =>
    save.mutate(limitYen, {
      onError: (error) => toast.error(errorMessage(error, { namespace: "wallet" })),
    });
  const form = useAppForm({
    defaultValues: { amount: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(BigInt(value.amount));
        formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, OWN_LIMIT_FIELD_OF_REASON, "wallet");
      }
    },
  });

  const canClear = limit.ownLimitYen !== undefined && ownLimitProblem(limit, null) === null;

  return (
    <section>
      <SectionTitle>{t("limit.choose")}</SectionTitle>
      <Card className="mt-1 flex flex-col gap-4 p-4">
        <p className="text-sm font-bold">
          {t("limit.own")}:{" "}
          <span data-testid="spending-limit-own">
            {limit.ownLimitYen === undefined
              ? t("limit.unlimited")
              : yen(limit.ownLimitYen, i18n.language)}
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          {limitPresets(limit).map((preset) => (
            <Button
              key={preset.toString()}
              variant={limit.ownLimitYen === preset ? "primary" : "secondary"}
              size="sm"
              disabled={save.isPending}
              onClick={() => choose(preset)}
            >
              {yen(preset, i18n.language)}
            </Button>
          ))}
        </div>
        <form.AppForm>
          <form.Form>
            <FieldRow>
              <form.AppField name="amount" validators={{ onChange: ownLimitRule(limit) }}>
                {(field) => (
                  <field.TextField
                    namespace="wallet"
                    label={t("limit.custom")}
                    live
                    className="flex-1"
                    inputMode="numeric"
                    input={digitsOnly}
                  />
                )}
              </form.AppField>

              <form.Subscribe selector={(state) => state.values.amount === ""}>
                {(off) => (
                  <form.SubmitButton disabled={off || save.isPending}>
                    {t("limit.save")}
                  </form.SubmitButton>
                )}
              </form.Subscribe>
            </FieldRow>
          </form.Form>
        </form.AppForm>
        {canClear && (
          <Button
            variant="ghost"
            className="self-start"
            disabled={save.isPending}
            onClick={() => choose(null)}
          >
            {t("limit.clear")}
          </Button>
        )}
      </Card>
    </section>
  );
}
