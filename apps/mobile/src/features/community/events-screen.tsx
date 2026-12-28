import { community } from "@tokuly/api";
import { can } from "@tokuly/core/community";
import { router } from "expo-router";
import { CalendarPlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useTheme } from "#/lib/theme";
import { useMakeHere } from "./community-actions";
import { itemsOf, NS, useCommunity, useEvents } from "./data";
import { EventCard } from "./event-card";
import { useCommunitySubject } from "./subject";

function NoEvents({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const make = useMakeHere(c, "event");
  if (make) return <Nothing of="communityEvents" {...make} />;
  return <EmptyState emoji="🗓️" title={t("event.empty")} body={t("event.emptyBody")} />;
}

/**
 * `/g/<handle>/events`: a community's events, the coming ones or the ones
 * that are over, and making one for whoever may (the staff, or members
 * where the community lets them).
 */
export function EventsScreen({ handle }: { handle: string }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const query = useCommunity(handle);
  const c = query.data;
  useCommunitySubject(c);
  const [past, setPast] = useState(false);
  const events = useEvents(c?.id ?? "", past);
  const list = itemsOf(events.data);
  if (notRead(query)) return <NotRead query={query} />;
  if (!c) return <EmptyState emoji="🫥" title={t("notFound.title")} body={t("notFound.body")} />;
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <ScrollView
        testID="community-events-screen"
        contentContainerClassName="gap-3 px-4 pt-4 pb-12"
        refreshControl={
          <RefreshControl
            refreshing={events.isRefetching}
            onRefresh={() => void events.refetch()}
          />
        }
      >
        <View className="flex-row flex-wrap items-center gap-2">
          <ChoiceChips
            testID="events"
            label={t("common:choose.show")}
            value={past ? "past" : "upcoming"}
            onChange={(next) => setPast(next === "past")}
            options={[
              { value: "upcoming", label: t("event.upcoming") },
              { value: "past", label: t("event.past") },
            ]}
          />
          <View className="flex-1" />
          {can(c, community.Permission.CREATE_EVENT) && (
            <Button
              testID="event-create"
              size="sm"
              icon={<CalendarPlus size={16} color={colors["on-brand"]} />}
              onPress={() => router.push(`/g/${c.handle}/new-event`)}
            >
              {t("event.create")}
            </Button>
          )}
        </View>
        {notRead(events) ? (
          <NotRead query={events} />
        ) : list.length === 0 ? (
          past ? (
            <EmptyState emoji="🗓️" title={t("event.emptyPast")} />
          ) : (
            <NoEvents community={c} />
          )
        ) : (
          <>
            {list.map((event) => (
              <EventCard key={event.id} event={event} handle={c.handle} community={c} />
            ))}
            <LoadMore button query={events} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
