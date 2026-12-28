import { useInfiniteQuery } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import { can } from "@tokuly/core/community";
import { planQueries } from "@tokuly/core/plans";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshControl, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChoiceChips } from "#/components/choice-chips";
import { LoadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { EmptyState, Gone, NotRead, notRead } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { planClient, usePlanZone } from "#/features/plans/data";
import { PlanCard } from "#/features/plans/plan-card";
import { useMakeHere } from "./community-actions";
import { NS, useCommunity } from "./data";
import { useCommunitySubject } from "./subject";

function NoPlans({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const make = useMakeHere(c, "communityPlan");
  if (make) return <Nothing of="communityPlans" {...make} />;
  return <EmptyState emoji="🗓️" title={t("plan.empty")} body={t("plan.emptyBody")} />;
}

/**
 * `/g/<handle>/events`: a community's plans, the coming ones or the ones
 * that are over, and making one for whoever may (the staff, or members
 * where the community lets them).
 */
export function CommunityPlansScreen({ handle }: { handle: string }) {
  const { t } = useTranslation(NS);
  const query = useCommunity(handle);
  const c = query.data;
  useCommunitySubject(c);
  const [past, setPast] = useState(false);
  const zone = usePlanZone();
  const list = useInfiniteQuery({
    ...planQueries.ofCommunity(planClient, c?.id ?? "", past),
    enabled: Boolean(c),
  });
  const plans = list.data?.pages.flatMap((page) => page.plans) ?? [];
  if (notRead(query)) return <NotRead query={query} />;
  if (!c) return <Gone />;
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      {can(c, community.Permission.CREATE_EVENT) && (
        <NewButton
          testID="community-plan-new"
          onPress={() => router.push(`/plans/new?community=${c.handle}&circle=community`)}
        >
          {t("plan.new")}
        </NewButton>
      )}
      <ScrollView
        testID="community-plans-screen"
        contentContainerClassName="gap-3 px-4 pt-4 pb-12"
        refreshControl={
          <RefreshControl refreshing={list.isRefetching} onRefresh={() => void list.refetch()} />
        }
      >
        <ChoiceChips
          testID="community-plans"
          label={t("common:choose.show")}
          value={past ? "past" : "upcoming"}
          onChange={(next) => setPast(next === "past")}
          options={[
            { value: "upcoming", label: t("plan.upcoming") },
            { value: "past", label: t("plan.past") },
          ]}
        />
        {notRead(list) ? (
          <NotRead query={list} namespace="plans" />
        ) : plans.length === 0 ? (
          past ? (
            <EmptyState emoji="🗓️" title={t("plan.emptyPast")} />
          ) : (
            <NoPlans community={c} />
          )
        ) : (
          <>
            {plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} zone={zone} named={false} />
            ))}
            <LoadMore button query={list} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
