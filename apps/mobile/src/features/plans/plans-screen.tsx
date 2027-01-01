import { useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { PLAN_FILTERS, planKeys } from "@tokuly/core/plans";
import { router } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { usePlace } from "#/components/held";
import { NewButton } from "#/components/new-button";
import { EmptyState, NotRead, notRead, Page, Row, Section } from "#/components/page";
import { TabSwipe, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useTabParam } from "#/lib/tab-param";
import { sticker, useTheme } from "#/lib/theme";
import { useCountdowns, usePlanList, usePlanZone, usePolls } from "./data";
import { DaysList } from "./days/days-list";
import { FreeStrip } from "./free/strip";
import { PlanCard } from "./plan-card";
import { PollList } from "./polls/poll-list";

const TABS = ["plans", "polls", "moments"] as const;
type Tab = (typeof TABS)[number];
type Filter = keyof typeof PLAN_FILTERS;

/**
 * "あそぶ": who is free right now, then the viewer's plans or their date
 * polls (with how many wait for an answer) or countdowns, and the calendar.
 */
export function PlansScreen() {
  const { t } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [tab, setTab] = useTabParam(TABS, "plans");
  const [counting, setCounting] = useState(false);
  const { polls } = usePolls();
  const invited = usePlanList(plans.PlanListFilter.INVITED);
  const waiting = polls?.filter(
    (poll) => poll.status === plans.PollStatus.OPEN && !poll.answeredByMe,
  ).length;

  return (
    <Page
      testID="plans-screen"
      refresh={() => queryClient.refetchQueries({ queryKey: planKeys.all, type: "active" })}
    >
      {/* A plan is made from the create sheet. */}
      {tab !== "moments" ? (
        <NewButton
          testID="polls-new"
          shown={tab === "polls"}
          onPress={() => router.push("/plans/polls/new")}
        >
          {t("plans:poll.new")}
        </NewButton>
      ) : (
        <NewButton testID="countdowns-new" onPress={() => setCounting(true)}>
          {t("plans:countdown.add")}
        </NewButton>
      )}
      <FreeStrip />
      <Todays />
      <Tabs<Tab>
        testID="plans-tab"
        value={tab}
        onChange={setTab}
        items={[
          { value: "plans", label: t("plans:tabs.plans"), badge: invited.plans?.length },
          { value: "polls", label: t("plans:tabs.polls"), badge: waiting },
          { value: "moments", label: t("plans:tabs.moments") },
        ]}
      />
      <TabSwipe values={TABS} value={tab} onChange={setTab}>
        {tab === "plans" ? (
          <PlanList />
        ) : tab === "polls" ? (
          <PollList />
        ) : (
          <DaysList making={counting} onMaking={setCounting} />
        )}
      </TabSwipe>
      <Section>
        <Row
          testID="plans-calendar"
          leading={<CalendarDays size={20} color={colors.ink} />}
          title={t("plans:calendar.title")}
          onPress={() => router.push("/plans/calendar")}
        />
      </Section>
    </Page>
  );
}

/** The countdowns whose day it is, over the tabs, as on the web: what is under them waits for them. Unread is quiet: their own tab says it. */
function Todays() {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const countdowns = useCountdowns();
  const place = usePlace(countdowns);
  const todays = (countdowns.data ?? []).filter((countdown) => countdown.daysLeft === 0);
  if (place !== "here" || todays.length === 0) return null;
  return (
    <View className="gap-2">
      {todays.map((countdown) => (
        // Drawn by hand: the day itself, in its colour.
        <Pressable
          key={countdown.id}
          testID={`plans-today-${countdown.id}`}
          accessibilityRole="link"
          onPress={() => router.push(`/plans/countdowns/${countdown.id}`)}
          className="flex-row items-center gap-3 rounded-card bg-brand px-4 py-3 active:opacity-80"
          style={sticker(colors)}
        >
          <Text className="text-3xl leading-10">{countdown.emoji || "🎉"}</Text>
          <View className="min-w-0 flex-1">
            <Text className="text-xs font-black text-on-brand opacity-85">
              {t("countdown.momentKicker")}
            </Text>
            <Text numberOfLines={1} className="text-lg font-black text-on-brand">
              {countdown.title}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

/**
 * The viewer's plans — what is coming (their own and the ones friends asked
 * them to), invitations waiting for an answer, and
 * what is over.
 */
function PlanList() {
  const { t } = useTranslation(["plans", "mobile"]);
  const zone = usePlanZone();
  const [filter, setFilter] = useState<Filter>("upcoming");
  const invited = usePlanList(plans.PlanListFilter.INVITED);
  const list = usePlanList(PLAN_FILTERS[filter]);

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
      ) : filter === "invited" ? (
        <EmptyState
          emoji="💌"
          title={t("plans:plan.empty.invited")}
          body={t("plans:plan.emptyBody.invited")}
        />
      ) : (
        <Nothing of={filter === "past" ? "plansPast" : "plans"} />
      )}
    </View>
  );
}
