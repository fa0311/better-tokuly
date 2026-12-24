import { plans } from "@tokuly/api";
import { router } from "expo-router";
import { CalendarDays, Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { EmptyState, NotRead, notRead, Page, Row, Section } from "#/components/page";
import { TabSwipe, Tabs } from "#/components/tabs";
import { useTheme } from "#/lib/theme";
import { CountdownList } from "./countdowns/countdown-list";
import { usePlanList, usePlanZone, usePolls } from "./data";
import { FreeStrip } from "./free/strip";
import { PlanCard } from "./plan-card";
import { PollList } from "./polls/poll-list";

type Tab = "plans" | "polls" | "moments";
type Filter = "upcoming" | "invited" | "past";
const FILTERS: Record<Filter, plans.PlanListFilter> = {
  upcoming: plans.PlanListFilter.UPCOMING,
  invited: plans.PlanListFilter.INVITED,
  past: plans.PlanListFilter.PAST,
};
const EMPTY_EMOJI: Record<Filter, string> = { upcoming: "🎈", invited: "💌", past: "📼" };

/**
 * "あそぶ": who is free right now, then the viewer's plans or their date
 * polls (with how many wait for an answer) or countdowns, and the calendar.
 */
export function PlansScreen() {
  const { t } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const [tab, setTab] = useState<Tab>("plans");
  const { polls } = usePolls();
  const waiting = polls?.filter(
    (poll) => poll.status === plans.PollStatus.OPEN && !poll.answeredByMe,
  ).length;

  return (
    <Page testID="plans-screen">
      <FreeStrip />
      <Tabs<Tab>
        testID="plans-tab"
        value={tab}
        onChange={setTab}
        items={[
          { value: "plans", label: t("plans:tabs.plans") },
          { value: "polls", label: t("plans:tabs.polls"), badge: waiting },
          { value: "moments", label: t("plans:tabs.moments") },
        ]}
      />
      <TabSwipe values={["plans", "polls", "moments"] as const} value={tab} onChange={setTab}>
        {tab === "plans" ? <PlanList /> : tab === "polls" ? <PollList /> : <CountdownList />}
      </TabSwipe>
      <Section>
        <Row
          testID="plans-calendar"
          icon={<CalendarDays size={20} color={colors.ink} />}
          label={t("plans:calendar.title")}
          onPress={() => router.push("/plans/calendar")}
        />
      </Section>
    </Page>
  );
}

/**
 * The viewer's plans — what is coming (their own and the ones friends asked
 * them to), invitations waiting for an answer, and
 * what is over.
 */
function PlanList() {
  const { t } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const [filter, setFilter] = useState<Filter>("upcoming");
  const invited = usePlanList(plans.PlanListFilter.INVITED);
  const list = usePlanList(FILTERS[filter]);

  return (
    <View className="gap-4">
      <ChoiceChips<Filter>
        testID="plans-filter"
        label={t("plans:plan.filter.label")}
        value={filter}
        onChange={setFilter}
        options={[
          { value: "upcoming", label: t("plans:plan.filter.upcoming") },
          {
            value: "invited",
            label: t("plans:plan.filter.invited"),
            badge: invited.plans?.length ?? 0,
          },
          { value: "past", label: t("plans:plan.filter.past") },
        ]}
      />
      {notRead(list.paging) ? (
        <NotRead query={list.paging} />
      ) : list.plans?.length ? (
        <View className="gap-3">
          {list.plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} zone={zone} />
          ))}
          {list.paging.hasNextPage && (
            <Button
              variant="secondary"
              block
              loading={list.paging.isFetchingNextPage}
              onPress={() => void list.paging.fetchNextPage()}
            >
              {t("mobile:plans.more")}
            </Button>
          )}
        </View>
      ) : (
        <EmptyState
          emoji={EMPTY_EMOJI[filter]}
          title={t(`plans:plan.empty.${filter}`)}
          body={t(`plans:plan.emptyBody.${filter}`)}
          action={
            filter === "upcoming" && (
              <Button
                testID="plans-new"
                icon={<Plus size={18} color={colors["on-brand"]} />}
                onPress={() => router.push("/plans/new")}
              >
                {t("plans:plan.new")}
              </Button>
            )
          }
        />
      )}
    </View>
  );
}
