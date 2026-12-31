import { useMutation, useQueryClient } from "@tanstack/react-query";
import { quest, toMillis } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import { difficultyKey, fraction, rerollLine, showClaim, showReroll } from "@tokuly/core/quest";
import { QUEST_ANSWERS } from "@tokuly/core/quest/answers";
import { ArrowRight, Check, Gift, Shuffle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { useOpenPath } from "#/features/engagement";
import { useBalance } from "#/features/wallet";
import { useAccountNow } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useRemainingText } from "#/lib/remaining";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { missionClient, useLocalized, useMissions } from "./api";
import { reveal } from "./celebrate";
import { RewardLine } from "./parts";

const DIFFICULTY_TINT = {
  easy: "bg-mint text-[#17122b]",
  normal: "bg-sky text-[#17122b]",
  hard: "bg-pink text-white",
} as const;

/**
 * Today's and this week's missions: progress, claiming (coins, XP, sometimes
 * a badge), the bonus for finishing the day, one reroll a day, and rewards of
 * earlier days that were never collected.
 */
export function Missions() {
  const { t } = useTranslation("quest");
  const queryClient = useQueryClient();
  const balance = useBalance();
  const missions = useMissions();
  const data = missions.data;
  const { ms: now } = useAccountNow(30_000);
  const left = useRemainingText();
  const [rerolling, setRerolling] = useState<quest.Mission | null>(null);

  const claim = useMutation({
    mutationFn: (mission: quest.Mission) => missionClient().claimMission({ missionId: mission.id }),
    onSuccess: (response, asked) => {
      const mission = response.mission ?? asked;
      showClaim(queryClient, response, asked);
      // The coins arrive as a wallet push too; asking makes the balance right even without one.
      void balance.refresh();
      if (!response.granted) return;
      const shown = reveal({
        kind: "claim",
        mission,
        reward: response.reward,
        bonus: response.bonus,
      });
      if (shown === "toast") {
        const coins = (response.reward?.coins ?? 0) + (response.bonus?.coins ?? 0);
        const xp = (response.reward?.xp ?? 0) + (response.bonus?.xp ?? 0);
        say(
          QUEST_ANSWERS,
          "missions.claimed",
          { count: coins, coins, xp },
          { detail: Boolean(response.bonus) },
        );
      }
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "quest" }));
      void missions.refetch();
    },
  });

  const reroll = useMutation({
    mutationFn: (mission: quest.Mission) =>
      missionClient().rerollMission({ missionId: mission.id }),
    onSuccess: (response) => {
      showReroll(queryClient, response);
      say(QUEST_ANSWERS, "missions.rerolled");
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "quest" }));
      void missions.refetch();
    },
  });

  if (notRead(missions) || !data)
    return (
      <NotRead
        query={missions}
        namespace="quest"
        loading={
          <Held>
            <div className="flex flex-col gap-3">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
          </Held>
        }
      />
    );

  const bonus = data.dailyBonus;
  const card = (mission: quest.Mission) => (
    <MissionCard
      key={mission.id}
      mission={mission}
      now={now}
      claiming={claim.isPending && claim.variables?.id === mission.id}
      onClaim={() => claim.mutate(mission)}
      onReroll={mission.rerollable ? () => setRerolling(mission) : undefined}
    />
  );

  return (
    <div className="flex flex-col gap-7">
      {data.unclaimed.length > 0 && (
        <section aria-label={t("missions.unclaimed")}>
          <Heading action={t("missions.unclaimedHint")}>{t("missions.unclaimed")}</Heading>
          <div className="mt-3 flex flex-col gap-3">{data.unclaimed.map(card)}</div>
        </section>
      )}

      <section aria-label={t("missions.daily")}>
        <Heading
          action={
            data.dailyResetsAt &&
            t("missions.resetsIn", { left: left(toMillis(data.dailyResetsAt), now) })
          }
        >
          {t("missions.daily")}
        </Heading>
        {data.daily.length === 0 ? (
          <EmptyState emoji="🌙" title={t("missions.none")} body={t("missions.noneBody")} />
        ) : (
          <div className="mt-3 flex flex-col gap-3">{data.daily.map(card)}</div>
        )}

        {bonus && bonus.required > 0 && (
          // Drawn by hand: what completing the day gives, a card with a dashed edge until it is earned.
          <div
            className={cn(
              "mt-3 flex items-center gap-3 rounded-card border-2 border-dashed border-ink px-4 py-3",
              bonus.granted ? "bg-lime text-[#17122b]" : "bg-surface",
            )}
          >
            <Gift className="size-6 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-black">
                {bonus.granted ? t("missions.bonusGranted") : t("missions.bonus")}
              </p>
              <p className={cn("text-sm font-bold", !bonus.granted && "text-ink-soft")}>
                {t("missions.bonusProgress", { claimed: bonus.claimed, required: bonus.required })}
              </p>
            </div>
            <RewardLine reward={bonus.reward} className="shrink-0 justify-end" />
          </div>
        )}

        <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-ink-soft">
          <Shuffle className="size-4 shrink-0" />
          {t(`missions.${rerollLine(data)}`)}
        </p>
      </section>

      {data.weekly && (
        <section aria-label={t("missions.weekly")}>
          <Heading
            action={
              data.weeklyResetsAt &&
              t("missions.resetsIn", { left: left(toMillis(data.weeklyResetsAt), now) })
            }
          >
            {t("missions.weekly")}
          </Heading>
          <div className="mt-3">{card(data.weekly)}</div>
        </section>
      )}

      <ConfirmDialog
        open={rerolling !== null}
        onOpenChange={(open) => !open && setRerolling(null)}
        title={t("missions.rerollConfirm.title")}
        description={t("missions.rerollConfirm.body")}
        confirmLabel={t("missions.rerollConfirm.action")}
        send={async () => rerolling && reroll.mutateAsync(rerolling)}
      />
    </div>
  );
}

function MissionCard({
  mission,
  now,
  claiming,
  onClaim,
  onReroll,
}: {
  mission: quest.Mission;
  now: number;
  claiming: boolean;
  onClaim(): void;
  /** Unset when the day's reroll is used. */
  onReroll?: () => void;
}) {
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const openPath = useOpenPath();
  const left = useRemainingText();
  const title = text(mission.title);
  const difficulty = difficultyKey(mission.difficulty);
  const active = mission.state === quest.MissionState.ACTIVE;
  const completed = mission.state === quest.MissionState.COMPLETED;
  const claimed = mission.state === quest.MissionState.CLAIMED;
  const expired = mission.state === quest.MissionState.EXPIRED;
  // A mission of an earlier period keeps its place in the list until it is claimed; it cannot be swapped.
  const current = mission.endsAt ? toMillis(mission.endsAt) > now : false;
  const progress = t("missions.progress", {
    progress: formatNumber(i18n.language, Number(mission.progress)),
    target: formatNumber(i18n.language, Number(mission.target)),
  });

  return (
    <article
      aria-label={title}
      data-state={claimed ? "claimed" : completed ? "completed" : expired ? "expired" : "active"}
      className={cn(
        "sticker rounded-card p-4",
        completed ? "bg-brand-soft" : "bg-surface",
        (claimed || expired) && "opacity-70",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-surface-2 text-2xl"
          aria-hidden
        >
          {mission.emoji || "🎯"}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Heading level={3}>{title}</Heading>
            {difficulty && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-black",
                  DIFFICULTY_TINT[difficulty],
                )}
              >
                {t(`missions.difficulty.${difficulty}`)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-ink-soft">{text(mission.description)}</p>
        </div>
        {active && current && onReroll && (
          <button
            type="button"
            onClick={onReroll}
            aria-label={t("missions.reroll", { title })}
            title={t("missions.rerollShort")}
            className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
          >
            <Shuffle className="size-[18px]" />
          </button>
        )}
      </div>

      <div className="mt-3 flex items-center gap-3">
        <ProgressBar
          className="flex-1"
          value={claimed || completed ? 1 : fraction(mission.progress, mission.target)}
          label={t("missions.progressLabel", { title })}
          valueText={progress}
          tone={claimed || completed ? "lime" : "brand"}
        />
        <span className="shrink-0 text-sm font-black tabular-nums">{progress}</span>
      </div>

      {/* As high as its button in every state: claimed, the missions under it stay. */}
      <div className="mt-3 flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <RewardLine reward={mission.reward} />
        {completed ? (
          <Button
            variant="lime"
            size="sm"
            loading={claiming}
            onClick={onClaim}
            icon={<Gift className="size-4" />}
          >
            {t("missions.claim")}
          </Button>
        ) : claimed ? (
          <span className="inline-flex items-center gap-1 text-sm font-black text-success">
            <Check className="size-4" />
            {t("missions.claimedState")}
          </span>
        ) : expired ? (
          <span className="text-sm font-bold text-ink-faint">{t("missions.expired")}</span>
        ) : mission.path ? (
          <button
            type="button"
            onClick={() => openPath(mission.path)}
            className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-black text-brand hover:bg-surface-2"
          >
            {t("missions.go")}
            <ArrowRight className="size-4" />
          </button>
        ) : (
          mission.endsAt && (
            <span className="text-sm font-bold text-ink-faint">
              {t("missions.endsIn", { left: left(toMillis(mission.endsAt), now) })}
            </span>
          )
        )}
      </div>
    </article>
  );
}
