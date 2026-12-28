import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type ask, errorReason, toMillis } from "@tokuly/api";
import { askKeys, hintOnOffer, knownFlame } from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { unreadBecause } from "@tokuly/core/query";
import { Lightbulb, MoreHorizontal, ShieldBan } from "lucide-react";
import { useEffect, useState } from "react";
import { UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { Coins } from "#/components/ui/coins";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { FormError } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { BalancePill, useBalance } from "#/features/wallet";
import { cn } from "#/lib/cn";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import {
  boxClient,
  complimentClient,
  rememberFlame,
  useFlameSummary,
  useFlames,
  useTopFlames,
} from "./api";
import { localized } from "./model";
import { SectionTitle, toastError } from "./parts";

/** The flames inbox: compliments the viewer received (never from whom), hints for coins, and this week's ranking among friends. */
export function FlamesScreen() {
  const { t, i18n } = useTranslation("ask");
  const queryClient = useQueryClient();
  const me = useMe();
  const flames = useFlames();
  const summaryRead = useFlameSummary();
  const summary = summaryRead.data;
  const topRead = useTopFlames();
  const list = flames.data?.pages.flatMap((page) => page.flames) ?? [];

  // Opening the inbox is seeing the flames: the badge clears, the NEW marks stay for this visit.
  // Seen only once the list has been read: marked any earlier (the summary is often in the
  // cache already), the list would come back without its NEW marks.
  const unseen = summary?.unseen ?? 0;
  const listed = flames.isSuccess;
  useEffect(() => {
    if (unseen <= 0 || !listed) return;
    complimentClient()
      .markFlamesSeen({ all: true })
      .then((response) =>
        queryClient.setQueryData<ask.FlameSummary>(askKeys.flameSummary, (known) =>
          known ? { ...known, unseen: response.unseen } : known,
        ),
      )
      .catch(() => {});
  }, [unseen, listed, queryClient]);

  return (
    <Page title={t("flames.title")} back="/ask" wide actions={<BalancePill />}>
      <div className="grid grid-cols-1 items-start gap-x-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <section className="lg:order-2">
          {summaryRead.isLoadingError ? (
            <NotRead query={summaryRead} compact />
          ) : (
            <Card className="bg-sun text-[#17122b]" data-testid="flame-summary">
              <div className="grid grid-cols-2 text-center">
                <div>
                  <p className="text-xs font-black opacity-70">{t("flames.total")}</p>
                  <p className="text-4xl font-black tabular-nums" data-testid="flame-total">
                    🔥{summary?.total ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-black opacity-70">{t("flames.thisWeek")}</p>
                  <p className="text-4xl font-black tabular-nums">{summary?.thisWeek ?? 0}</p>
                </div>
              </div>
              {summaryRead.isLoading && <Held />}
              {summary && summary.topQuestions.length > 0 && (
                <div className="mt-4 border-t-2 border-ink/20 pt-3">
                  <p className="text-xs font-black opacity-70">{t("flames.top")}</p>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {summary.topQuestions.slice(0, 3).map((entry) => (
                      <li
                        key={entry.question?.id}
                        className="flex items-center gap-2 text-sm font-black"
                      >
                        <span aria-hidden>{entry.question?.emoji}</span>
                        <span className="min-w-0 flex-1 truncate">
                          {localized(entry.question?.text, i18n.language)}
                        </span>
                        <span className="tabular-nums opacity-70">
                          {t("flames.times", { count: entry.count })}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}

          <SectionTitle>{t("flames.ranking")}</SectionTitle>
          <p className="-mt-2 mb-3 px-1 text-xs text-ink-soft">{t("flames.rankingLead")}</p>
          {notRead(topRead) ? (
            <NotRead
              query={topRead}
              compact
              loading={
                <Held>
                  <Skeleton className="h-24" />
                </Held>
              }
            />
          ) : topRead.data.entries.length === 0 ? (
            <p className="rounded-card bg-surface px-4 py-6 text-center text-sm font-bold text-ink-soft">
              🏆 {t("flames.rankingEmpty")}
            </p>
          ) : (
            <ol
              className="flex flex-col gap-1 rounded-card bg-surface p-2"
              data-testid="flame-ranking"
            >
              {topRead.data.entries.map((entry) => {
                const isMe = entry.user?.id === me?.user?.id;
                return (
                  <li
                    key={entry.user?.id}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-2",
                      isMe && "bg-brand-soft",
                    )}
                  >
                    <span className="w-6 text-center font-black tabular-nums">
                      {entry.rank <= 3 ? ["🥇", "🥈", "🥉"][entry.rank - 1] : entry.rank}
                    </span>
                    <Avatar user={entry.user} size="sm" />
                    <span className="min-w-0 flex-1 truncate font-bold">
                      {isMe ? t("flames.you") : <UserName user={entry.user} link={false} />}
                    </span>
                    <span className="font-black tabular-nums">🔥{entry.count}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="beside-lg lg:order-1">
          <SectionTitle className="lg:mt-0">{t("flames.list")}</SectionTitle>
          {notRead(flames) ? (
            <NotRead
              query={flames}
              loading={
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-24" />
                  <Skeleton className="h-24" />
                </div>
              }
            />
          ) : list.length === 0 ? (
            <Nothing of="flames" />
          ) : (
            <div className="flex flex-col gap-3" data-testid="flame-list">
              {list.map((flame) => (
                <FlameRow key={flame.id} flame={flame} />
              ))}
              <LoadMore query={flames} />
            </div>
          )}
        </section>
      </div>
    </Page>
  );
}

function FlameRow({ flame }: { flame: ask.Flame }) {
  const { t, i18n } = useTranslation("ask");
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState<"buy" | "block" | null>(null);
  const block = useMutation({
    mutationFn: () => boxClient().blockSender({ target: { case: "flameId", value: flame.id } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: askKeys.blocks });
      say(ASK_ANSWERS, "inbox.toast.blocked");
      setDialog(null);
    },
    onError: toastError,
  });

  // The price shown in the confirmation is the one the server has now, not the one this list was loaded with.
  const [checking, setChecking] = useState(false);
  const openPurchase = async () => {
    setChecking(true);
    try {
      await queryClient.refetchQueries({ queryKey: askKeys.flames });
      setDialog("buy");
    } finally {
      setChecking(false);
    }
  };

  return (
    <article className="sticker rounded-card bg-surface px-4 pt-3.5 pb-3" data-testid="flame-row">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-coral text-2xl"
        >
          {flame.question?.emoji || "🔥"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="leading-snug font-black break-words">
            {localized(flame.question?.text, i18n.language)}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-soft">
            {!flame.seen && (
              <span className="rounded-full bg-pink px-2 py-0.5 text-[11px] font-black text-white">
                {t("flames.new")}
              </span>
            )}
            <span>{t("flames.from")}</span>
            <time className="text-ink-faint">{compactAge(toMillis(flame.createdAt))}</time>
          </p>
        </div>
        <Menu
          title={t("inbox.actions.more")}
          trigger={
            <Button size="icon-sm" variant="ghost" aria-label={t("inbox.actions.more")}>
              <MoreHorizontal className="size-5" />
            </Button>
          }
          actions={[
            { label: t("flames.block"), icon: <ShieldBan />, onSelect: () => setDialog("block") },
          ]}
        />
      </div>

      {flame.hints.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1.5" data-testid="flame-hints">
          {flame.hints.map((hint) => (
            <li
              key={hint.kind}
              className="flex items-center gap-2 rounded-2xl bg-brand-soft px-3 py-2 text-sm font-bold"
            >
              <Lightbulb className="size-4 shrink-0 text-brand" />
              {localized(hint.text, i18n.language)}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex items-center gap-2">
        {flame.nextHintPrice > 0n ? (
          <Button
            size="sm"
            variant="secondary"
            icon={<Lightbulb className="size-4" />}
            loading={checking}
            onClick={openPurchase}
          >
            {t("flames.buyHint")}
            <Coins amount={flame.nextHintPrice} size="sm" />
          </Button>
        ) : (
          <span className="text-xs font-bold text-ink-faint">
            {flame.hints.length > 0 ? t("flames.allHints") : t("flames.noHints")}
          </span>
        )}
      </div>

      {dialog === "buy" && flame.nextHintPrice > 0n && (
        <HintPurchase flame={flame} onClose={() => setDialog(null)} />
      )}
      <ConfirmDialog
        open={dialog === "block"}
        onOpenChange={() => setDialog(null)}
        title={t("inbox.confirmBlock.title")}
        description={t("inbox.confirmBlock.body")}
        confirmLabel={t("inbox.confirmBlock.confirm")}
        danger
        loading={block.isPending}
        onConfirm={() => block.mutate()}
      />
    </article>
  );
}

/** Confirms a hint purchase: the price, the balance before and after; people who are short are sent to the wallet. */
function HintPurchase({ flame, onClose }: { flame: ask.Flame; onClose(): void }) {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const balance = useBalance();
  const navigate = useNavigate();
  // What this confirmation is for, whatever the list says since: a retried tap asks for the same hint at the same price.
  const offerOf = (shown: ask.Flame) => ({ ...hintOnOffer(shown), key: crypto.randomUUID() });
  const [{ position, price, key }, setOffer] = useState(() => offerOf(flame));
  const balanceFailed = unreadBecause(balance.read) === "failed";
  const short = balance.coins !== undefined && balance.coins < price;

  const buy = useMutation({
    mutationFn: () =>
      complimentClient().buyHint({
        flameId: flame.id,
        position,
        expectedPrice: price,
        idempotencyKey: key,
      }),
    onSuccess: (response) => {
      if (response.flame) rememberFlame(queryClient, response.flame);
      void balance.refresh();
      // What was actually charged, from the server: nothing when this purchase had already gone through.
      say(
        ASK_ANSWERS,
        response.coinsSpent > 0n ? "flames.purchase.boughtFor" : "flames.purchase.bought",
        { count: Number(response.coinsSpent) },
      );
      onClose();
    },
    onError: async (error) => {
      void balance.refresh();
      if (errorReason(error) !== "PRICE_CHANGED") return toastError(error);
      // The new price takes the old one's place, and is agreed to anew.
      await queryClient.refetchQueries({ queryKey: askKeys.flames });
      const now = knownFlame(queryClient, flame.id);
      if (now) setOffer(offerOf(now));
    },
  });
  const wrong =
    short && balance.coins !== undefined
      ? t("flames.purchase.short", { count: Number(price - balance.coins) })
      : errorReason(buy.error) === "PRICE_CHANGED"
        ? t("errors:PRICE_CHANGED")
        : undefined;

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("flames.purchase.title")}
      description={t("flames.purchase.body")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={buy.isPending}>
            {t("actions.cancel", { ns: "common" })}
          </Button>
          <Button
            loading={buy.isPending}
            disabled={balance.coins === undefined}
            labels={[t("flames.purchase.confirm"), t("flames.purchase.toWallet")]}
            onClick={() => (short ? void navigate({ to: "/wallet" }) : buy.mutate())}
          >
            {short ? t("flames.purchase.toWallet") : t("flames.purchase.confirm")}
          </Button>
        </>
      }
    >
      <dl className="flex flex-col gap-2 rounded-2xl bg-surface-2 p-4 text-sm font-bold">
        <div className="flex items-center justify-between" data-testid="hint-price">
          <dt>💡 {t("flames.purchase.price")}</dt>
          <dd>
            <Coins amount={price} />
          </dd>
        </div>
        {!balanceFailed && (
          <>
            <div className="flex items-center justify-between" data-testid="hint-balance">
              <dt>{t("flames.purchase.balance")}</dt>
              <dd className="flex h-6 items-center">
                {balance.coins === undefined ? (
                  <Skeleton className="h-5 w-14 rounded-full" />
                ) : (
                  <Coins amount={balance.coins} />
                )}
              </dd>
            </div>
            <div
              className="flex items-center justify-between border-t-2 border-line pt-2"
              data-testid="hint-after"
            >
              <dt>{t("flames.purchase.after")}</dt>
              <dd className="flex h-6 items-center">
                {balance.coins === undefined ? (
                  <Skeleton className="h-5 w-14 rounded-full" />
                ) : short ? (
                  "－"
                ) : (
                  <Coins amount={balance.coins - price} />
                )}
              </dd>
            </div>
          </>
        )}
      </dl>
      {balanceFailed && <NotRead compact query={balance.read} />}
      <div className="mt-3">
        <FormError data-testid="hint-short" error={wrong} />
      </div>
    </Dialog>
  );
}
