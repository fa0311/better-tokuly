import { Link } from "@tanstack/react-router";
import { plans } from "@tokuly/api";
import { planDay, planTimeText, untilText } from "@tokuly/core/plans";
import { CheckSquare, MapPin, MessageCircle, Receipt, Video } from "lucide-react";
import { Chip } from "#/components/ui/card";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { planTimeZone } from "../dates";
import { AvatarStack, MyAnswerChip, PlanEmoji } from "../parts";
import { PlanActionRow } from "./actions";

/** A plan in a list: when, what, where, who, the caller's own answer, and what can be done with it. */
export function PlanCard({
  plan,
  named = true,
}: {
  plan: plans.Plan;
  /** Says which community's it is; not on that community's own page. */
  named?: boolean;
}) {
  const { t, i18n } = useTranslation("plans");
  const cancelled = plan.status === plans.PlanStatus.CANCELLED;
  const until = !cancelled && !plan.over ? untilText(i18n, plan.time, planTimeZone()) : undefined;
  const people = plan.participants.flatMap((participant) =>
    participant.user ? [participant.user] : [],
  );
  return (
    <div
      className={cn(
        "sticker rounded-card bg-surface",
        (cancelled || plan.over) && "[&>a]:opacity-75",
      )}
    >
      <Link
        to="/plans/$planId"
        params={{ planId: plan.id }}
        className="flex gap-3 rounded-card p-4 pb-3 hover:bg-surface-2"
      >
        <PlanEmoji emoji={plan.emoji} day={planDay(plan.time, planTimeZone())} size="md" />
        <span className="min-w-0 flex-1">
          {named && plan.community && (
            <span className="block truncate text-xs font-black text-brand">
              <EmojiText text={plan.community.name} />
            </span>
          )}
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-lg font-black",
                cancelled && "line-through",
              )}
            >
              <EmojiText text={plan.title} />
            </span>
            {cancelled ? (
              <Chip className="bg-danger text-[#17122b]">{t("plan.cancelled")}</Chip>
            ) : (
              <MyAnswerChip plan={plan} />
            )}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm font-bold text-ink-soft">
            <span>{planTimeText(i18n, plan.time, planTimeZone())}</span>
            {until && (
              <span className="rounded-full bg-brand-soft px-2 text-xs font-black text-brand-strong">
                {until}
              </span>
            )}
          </span>
          {plan.online && (
            <span className="mt-0.5 flex items-center gap-1 text-sm text-ink-soft">
              <Video className="size-3.5 shrink-0" />
              {t("plan.online")}
            </span>
          )}
          {plan.place?.name && (
            <span className="mt-0.5 flex items-center gap-1 truncate text-sm text-ink-soft">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">{plan.place.name}</span>
            </span>
          )}
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-ink-soft">
            <AvatarStack users={people} total={plan.counts?.going ?? people.length} />
            <span>{t("plan.goingCount", { count: plan.counts?.going ?? 0 })}</span>
            {plan.placesLeft !== undefined && !cancelled && !plan.over && (
              <span>
                {plan.placesLeft > 0
                  ? t("plan.placesLeft", { count: plan.placesLeft })
                  : t("plan.full")}
              </span>
            )}
            {plan.checklistCount > 0 && (
              <span className="flex items-center gap-0.5">
                <CheckSquare className="size-3.5" />
                {plan.checklistDoneCount}/{plan.checklistCount}
              </span>
            )}
            {plan.expenseCount > 0 && (
              <span className="flex items-center gap-0.5">
                <Receipt className="size-3.5" />
                {plan.expenseCount}
              </span>
            )}
            {plan.commentCount > 0 && (
              <span className="flex items-center gap-0.5">
                <MessageCircle className="size-3.5" />
                {plan.commentCount}
              </span>
            )}
          </span>
        </span>
      </Link>
      <PlanActionRow plan={plan} className="px-4 pb-4" />
    </div>
  );
}
