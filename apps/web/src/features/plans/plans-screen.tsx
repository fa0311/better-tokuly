import { Link } from "@tanstack/react-router";
import { plans } from "@tokuly/api";
import { PLAN_FILTERS } from "@tokuly/core/plans";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { takesFocus } from "#/components/ui/focus-place";
import { Held, usePlace } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NewButton, NewLink } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { useCountdowns, usePlanList, usePolls } from "./api";
import { Moments } from "./countdown/moments";
import { FreeFriendsStrip } from "./free/free-strip";
import { PlanCard } from "./plan/plan-card";
import type { PlansTab } from "./plans-search";
import { PollCard } from "./poll/poll-card";

/**
 * `/plans`: the hub of "あそぶ" — who is free right now on top, then the
 * person's plans, date polls, and countdowns.
 */
export function PlansScreen({
  tab,
  onTabChange,
}: {
  tab: PlansTab;
  onTabChange(tab: PlansTab): void;
}) {
  const { t } = useTranslation("plans");
  const [creating, setCreating] = useState(false);
  const invited = usePlanList(plans.PlanListFilter.INVITED);
  const polls = usePolls();
  const waiting =
    polls.data?.filter((poll) => poll.status === plans.PollStatus.OPEN && !poll.answeredByMe)
      .length ?? 0;

  return (
    <Page
      title={t("common:nav.plans")}
      section="plans"
      actions={
        <>
          {/* A plan is made from the create sheet. */}
          {tab === "polls" && <NewLink to="/plans/polls/new">{t("poll.new")}</NewLink>}
          {tab === "moments" && (
            <NewButton onClick={() => setCreating(true)}>{t("countdown.add")}</NewButton>
          )}
          {/* Last, so that it stands still from tab to tab; its name where there is room for it. */}
          <Link
            to="/plans/calendar"
            aria-label={t("calendar.title")}
            className="pressable sticker-sm inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-surface px-3 text-sm font-bold sm:px-4"
          >
            <CalendarDays className="size-4" />
            <span className="max-sm:hidden">{t("calendar.title")}</span>
          </Link>
        </>
      }
    >
      <FreeFriendsStrip />

      <Todays />

      <Tabs<PlansTab>
        className="mt-6 mb-4"
        value={tab}
        onChange={onTabChange}
        items={[
          { value: "plans", label: t("tabs.plans"), badge: invited.data?.length },
          { value: "polls", label: t("tabs.polls"), badge: waiting },
          { value: "moments", label: t("tabs.moments") },
        ]}
      />

      {tab === "plans" && <PlansTabBody invitedCount={invited.data?.length ?? 0} />}
      {tab === "polls" && (
        <div className="flex flex-col gap-4">
          {notRead(polls.paging) ? (
            <NotRead query={polls.paging} loading={<ListSkeleton />} />
          ) : polls.data?.length ? (
            <ul ref={takesFocus} className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {polls.data.map((poll) => (
                <li key={poll.id}>
                  <PollCard poll={poll} />
                </li>
              ))}
              <li className="lg:col-span-2">
                <LoadMore query={polls.paging} />
              </li>
            </ul>
          ) : (
            <Nothing of="datePolls" />
          )}
        </div>
      )}
      {tab === "moments" && <Moments creating={creating} onCreating={setCreating} />}
    </Page>
  );
}

/**
 * The countdowns whose day it is, over the tabs: these wait for it, so that nothing is pushed down. Unread is
 * quiet: the countdowns' own tab says it.
 */
function Todays() {
  const { t } = useTranslation("plans");
  const countdowns = useCountdowns();
  const place = usePlace(countdowns);
  if (place === "waiting") return <Held />;
  const todays = (countdowns.data ?? []).filter((countdown) => countdown.daysLeft === 0);
  if (place === "missed" || todays.length === 0) return null;
  return (
    <ul className="mt-4 flex flex-col gap-2">
      {todays.map((countdown) => (
        <li key={countdown.id}>
          {/* Drawn by hand: the day itself, in its colour. */}
          <Link
            to="/plans/countdowns/$countdownId"
            params={{ countdownId: countdown.id }}
            className="pressable sticker flex animate-pop-in items-center gap-3 rounded-card bg-brand px-4 py-3 text-on-brand"
          >
            <span className="animate-float text-3xl" aria-hidden>
              {countdown.emoji || "🎉"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-black opacity-85">
                {t("countdown.momentKicker")}
              </span>
              <span className="block truncate text-lg font-black">{countdown.title}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

type Filter = keyof typeof PLAN_FILTERS;

function PlansTabBody({ invitedCount }: { invitedCount: number }) {
  const { t } = useTranslation("plans");
  const [filter, setFilter] = useVisitState<Filter>("plans", "upcoming");
  const list = usePlanList(PLAN_FILTERS[filter]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <ChoiceChips<Filter>
          label={t("plan.filter.label")}
          value={filter}
          onChange={setFilter}
          options={[
            { value: "upcoming", label: t("plan.filter.upcoming") },
            {
              value: "invited",
              label: t("plan.filter.invited"),
              badge: invitedCount,
            },
            { value: "past", label: t("plan.filter.past") },
          ]}
        />
      </div>
      {notRead(list.paging) ? (
        <NotRead query={list.paging} loading={<ListSkeleton />} />
      ) : list.data?.length ? (
        <ul ref={takesFocus} className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {list.data.map((plan) => (
            <li key={plan.id}>
              <PlanCard plan={plan} />
            </li>
          ))}
          <li className="lg:col-span-2">
            <LoadMore query={list.paging} showEnd={filter === "past" && list.data.length > 30} />
          </li>
        </ul>
      ) : filter === "invited" ? (
        <EmptyState emoji="💌" title={t("plan.empty.invited")} body={t("plan.emptyBody.invited")} />
      ) : (
        <Nothing of={filter === "past" ? "plansPast" : "plans"} />
      )}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <Skeleton className="h-28 rounded-card" />
      <Skeleton className="h-28 rounded-card" />
    </div>
  );
}
