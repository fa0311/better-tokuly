import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { errorReason, type quest, toMillis } from "@tokuly/api";
import {
  formatDay,
  friendStreak,
  questKeys,
  questQueries,
  restoreFailure,
  restoreState,
} from "@tokuly/core/quest";
import { QUEST_ANSWERS } from "@tokuly/core/quest/answers";
import { useState } from "react";
import { toast } from "sonner";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Coins } from "#/components/ui/coins";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FormError } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { StreakCard } from "#/components/ui/streak-card";
import { Nothing } from "#/features/create/nothing";
import { BalancePill, useBalance } from "#/features/wallet";
import { useAccountNow, useAccountTimeZone } from "#/lib/account-time";
import { errorMessage } from "#/lib/errors";
import { useRemainingText } from "#/lib/remaining";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { streakClient } from "./api";
import { FriendStreak } from "./friend-streak";
import { SectionTitle } from "./parts";

/**
 * `/quest/streaks`: every friend streak 🔥 — how many days, whose turn it is
 * today, the hourglass when one is about to end, the way to the next
 * milestone — and bringing back one that ended within the last day, for
 * coins.
 */
export function StreaksScreen() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("quest");
  const queryClient = useQueryClient();
  const balance = useBalance();
  const navigate = useNavigate();
  const zone = useAccountTimeZone();
  const { ms: now } = useAccountNow(30_000);
  // With the price the confirmation shows, whatever the list says since.
  const [restoring, setRestoring] = useState<{ streak: quest.Streak; cost: number } | null>(null);

  const query = useInfiniteQuery(questQueries.streaks(streakClient));

  const restore = useMutation({
    mutationFn: ({ streak, cost }: { streak: quest.Streak; cost: number }) =>
      streakClient().restoreStreak({ userId: streak.friend?.id ?? "", expectedPrice: cost }),
    onSuccess: (response, { streak }) => {
      setRestoring(null);
      void queryClient.invalidateQueries({ queryKey: questKeys.streaks });
      void queryClient.invalidateQueries({ queryKey: questKeys.profiles });
      void balance.refresh();
      say(QUEST_ANSWERS, "streaks.restored", {
        name: nameOf({ user: streak.friend }),
        count: response.streak?.days ?? streak.lostDays,
      });
    },
    onError: async (error, { streak }) => {
      if (errorReason(error) === "PRICE_CHANGED") {
        // The new price takes the old one's place in the open confirmation, and is agreed to anew.
        // One closed meanwhile stays closed, and one opened for another friend stays theirs.
        const now = (await query.refetch()).data?.pages[0]?.restore;
        if (now)
          setRestoring((open) =>
            open?.streak === streak ? { streak, cost: now.costCoins } : open,
          );
        return;
      }
      setRestoring(null);
      void queryClient.invalidateQueries({ queryKey: questKeys.streaks });
      if (restoreFailure(errorReason(error)) === "buy")
        say(
          QUEST_ANSWERS,
          "errors:INSUFFICIENT_COINS",
          {},
          { step: () => void navigate({ to: "/wallet/buy" }) },
        );
      else toast.error(errorMessage(error, { namespace: "quest" }));
    },
  });

  const pages = query.data?.pages ?? [];
  const offer = pages[0]?.restore;
  const streaks = pages.flatMap((page) => page.streaks);
  const rows = streaks.map((streak) => ({ streak, look: friendStreak(streak, now, zone).look }));
  const lost = rows.filter((row) => row.look === "lost");
  const running = rows.filter((row) => row.look !== "lost" && row.look !== "none");
  const cost = offer?.costCoins ?? 0;
  const confirm = restoreState({
    cost: restoring?.cost ?? cost,
    coins: balance.coins,
    available: Boolean(offer?.available),
    restorableUntilMs: restoring?.streak.restorableUntil
      ? toMillis(restoring.streak.restorableUntil)
      : 0,
    nowMs: now,
  });

  return (
    <Page title={t("title")} section="quest" actions={<BalancePill />}>
      {notRead(query) ? (
        <NotRead
          query={query}
          namespace="quest"
          loading={
            <div className="flex flex-col gap-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          }
        />
      ) : streaks.length === 0 ? (
        <Nothing of="streaks" />
      ) : (
        <>
          {lost.length > 0 && (
            <section aria-label={t("streaks.lost")} className="mb-7">
              <SectionTitle>{t("streaks.lost")}</SectionTitle>
              <p className="mt-1 text-sm text-ink-soft">
                {offer?.available
                  ? t("streaks.restoreHint", { count: cost, coins: cost })
                  : t("streaks.restoreUsed", {
                      date: offer?.availableAgainOn
                        ? formatDay(offer.availableAgainOn, i18n.language)
                        : "",
                    })}
              </p>
              <ul className="mt-3 flex flex-col gap-3">
                {lost.map(({ streak }) => (
                  <LostRow
                    key={streak.friend?.id}
                    streak={streak}
                    now={now}
                    cost={cost}
                    available={Boolean(offer?.available)}
                    onRestore={() => {
                      restore.reset();
                      setRestoring({ streak, cost });
                    }}
                  />
                ))}
              </ul>
            </section>
          )}

          {running.length > 0 && (
            <section aria-label={t("streaks.running")}>
              <SectionTitle aside={t("streaks.count", { count: running.length })}>
                {t("streaks.running")}
              </SectionTitle>
              <ul className="mt-3 flex flex-col gap-3">
                {running.map(({ streak }) => (
                  <FriendStreak as="li" key={streak.friend?.id} streak={streak} now={now} />
                ))}
              </ul>
            </section>
          )}
          <LoadMore query={query} />

          <p className="mt-7 rounded-2xl bg-surface-2 px-4 py-3 text-sm leading-relaxed text-ink-soft">
            {t("streaks.rules")}
          </p>
        </>
      )}

      {/* Coins are only spent when they are there: short of them, the way is to buy more. */}
      <ConfirmDialog
        open={restoring !== null}
        onOpenChange={(open) => !open && setRestoring(null)}
        title={t("streaks.restoreConfirm.title", {
          name: nameOf({ user: restoring?.streak.friend }),
          count: restoring?.streak.lostDays ?? 0,
        })}
        description={t("streaks.restoreConfirm.body")}
        confirmLabel={t("streaks.restoreConfirm.action")}
        loading={restore.isPending}
        confirmDisabled={confirm !== "ready"}
        onConfirm={() => restoring && restore.mutate(restoring)}
      >
        <dl className="flex flex-col gap-2 rounded-2xl bg-surface-2 p-4 text-sm font-bold">
          <div className="flex items-center justify-between">
            <dt>{t("streaks.restoreConfirm.cost")}</dt>
            <dd data-testid="restore-cost">
              <Coins amount={restoring?.cost ?? cost} />
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>{t("streaks.restoreConfirm.balance")}</dt>
            <dd className="flex h-6 items-center">
              {balance.coins === undefined ? "…" : <Coins amount={balance.coins} />}
            </dd>
          </div>
        </dl>
        <div className="mt-3">
          <FormError
            error={
              confirm === "short" ? (
                <>
                  {t("streaks.restoreConfirm.short")}{" "}
                  <Link to="/wallet/buy" className="underline">
                    {t("streaks.buyCoins")}
                  </Link>
                </>
              ) : confirm === "used" ? (
                t("errors:RESTORE_ALREADY_USED")
              ) : confirm === "over" ? (
                t("errors:RESTORE_WINDOW_OVER")
              ) : errorReason(restore.error) === "PRICE_CHANGED" ? (
                t("errors:PRICE_CHANGED")
              ) : undefined
            }
          />
        </div>
      </ConfirmDialog>
    </Page>
  );
}

/** One that ended within the last day, and bringing it back for coins. */
function LostRow({
  streak,
  now,
  cost,
  available,
  onRestore,
}: {
  streak: quest.Streak;
  now: number;
  cost: number;
  available: boolean;
  onRestore(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("quest");
  const left = useRemainingText();
  const friend = streak.friend;
  if (!friend) return null;
  const until = streak.restorableUntil ? toMillis(streak.restorableUntil) : 0;
  return (
    <StreakCard
      as="li"
      label={t("streaks.lostLabel", {
        name: nameOf({ user: friend }),
        count: streak.lostDays,
      })}
      look="lost"
      face={<Avatar user={friend} size="md" outlined className="grayscale" />}
      title={<UserName user={friend} link={false} />}
      keep={t("streaks.lostDays", { count: streak.lostDays })}
      tone="lost"
      ends={until > now ? t("streaks.restorableFor", { left: left(until, now) }) : undefined}
      days={streak.lostDays}
      best={streak.bestDays}
    >
      <Button variant="lime" size="sm" disabled={!available || until <= now} onClick={onRestore}>
        {t("streaks.restore")} <Coins amount={cost} size="sm" />
      </Button>
    </StreakCard>
  );
}
