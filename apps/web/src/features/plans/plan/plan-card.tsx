import { Link } from "@tanstack/react-router";
import { plans } from "@tokuly/api";
import { planDay, planTimeText, rsvpKey, untilText } from "@tokuly/core/plans";
import { CheckSquare, MapPin, MessageCircle, Receipt } from "lucide-react";
import { Chip } from "#/components/ui/card";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { planTimeZone } from "../dates";
import { AvatarStack, PlanEmoji } from "../parts";
import { PlanActionRow } from "./actions";

const RSVP_TONE: Record<number, string> = {
  [plans.Rsvp.GOING]: "bg-lime text-[#17122b]",
  [plans.Rsvp.MAYBE]: "bg-sun text-[#17122b]",
  [plans.Rsvp.DECLINED]: "bg-surface-3 text-ink-soft",
  [plans.Rsvp.INVITED]: "bg-pink text-white",
  [plans.Rsvp.WAITLISTED]: "bg-sky text-[#17122b]",
};

export function RsvpChip({ rsvp, className }: { rsvp: plans.Rsvp; className?: string }) {
  const { t } = useTranslation("plans");
  return <Chip className={cn(RSVP_TONE[rsvp], className)}>{t(`rsvp.short.${rsvpKey(rsvp)}`)}</Chip>;
}

/** A plan in a list: when, what, where, who, the caller's own answer, and what can be done with it. */
export function PlanCard({ plan }: { plan: plans.Plan }) {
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
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-lg font-black",
                cancelled && "line-through",
              )}
            >
              {plan.title}
            </span>
            {cancelled ? (
              <Chip className="bg-danger text-white">{t("plan.cancelled")}</Chip>
            ) : (
              <RsvpChip rsvp={plan.myRsvp} />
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
          {plan.place?.name && (
            <span className="mt-0.5 flex items-center gap-1 truncate text-sm text-ink-soft">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">{plan.place.name}</span>
            </span>
          )}
          <span className="mt-2 flex items-center gap-3 text-xs font-bold text-ink-soft">
            <AvatarStack users={people} total={plan.counts?.going ?? people.length} />
            <span>{t("plan.goingCount", { count: plan.counts?.going ?? 0 })}</span>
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
