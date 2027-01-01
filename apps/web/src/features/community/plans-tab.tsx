import { useInfiniteQuery } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { planQueries } from "@tokuly/core/plans";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { takesFocus } from "#/components/ui/focus-place";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { useKeptPlace } from "#/components/ui/scroller";
import { Nothing } from "#/features/create/nothing";
import { planClient } from "#/features/plans/api";
import { PlanCard } from "#/features/plans/plan/plan-card";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { NS } from "./api";
import { useMakeHere } from "./community-actions";

/** The community's calendar: its plans that are coming, and those that are over. */
export function PlansTab({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const { part, keep } = useKeptPlace<HTMLDivElement>();
  const [past, setPast] = useVisitState(`community plans ${c.id}`, false);
  const list = useInfiniteQuery(planQueries.ofCommunity(planClient, c.id, past));
  const plans = list.data?.pages.flatMap((page) => page.plans);
  const make = useMakeHere(c, "communityPlan");
  return (
    <div ref={part}>
      <ChoiceChips
        label={t("common:choose.show")}
        options={[
          { value: "upcoming", label: t("plan.upcoming") },
          { value: "past", label: t("plan.past") },
        ]}
        value={past ? "past" : "upcoming"}
        onChange={(next) => {
          keep();
          setPast(next === "past");
        }}
      />
      <div className="mt-3 flex flex-col gap-3">
        {notRead(list) ? (
          <NotRead query={list} loading={<Skeleton className="h-28" />} namespace={NS} />
        ) : plans?.length === 0 ? (
          past ? (
            <EmptyState emoji="🗓️" title={t("plan.emptyPast")} />
          ) : make ? (
            <Nothing of="communityPlans" {...make} />
          ) : (
            <EmptyState emoji="🗓️" title={t("plan.empty")} body={t("plan.emptyBody")} />
          )
        ) : (
          <div ref={takesFocus} className="flex flex-col gap-3">
            {plans?.map((plan) => (
              <PlanCard key={plan.id} plan={plan} named={false} />
            ))}
            <LoadMore query={list} />
          </div>
        )}
      </div>
    </div>
  );
}
