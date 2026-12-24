import { community } from "@tokuly/api";
import { can } from "@tokuly/core/community";
import { router } from "expo-router";
import { CalendarPlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { sticker, useTheme } from "#/lib/theme";
import { itemsOf, NS, useCommunity, useEvents } from "./data";
import { EventCard } from "./event-card";
import { useCommunitySubject } from "./subject";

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
  const tab = (value: boolean, label: string, testID: string) => (
    <Pressable
      testID={testID}
      accessibilityRole="tab"
      accessibilityState={{ selected: past === value }}
      onPress={() => setPast(value)}
      className={`h-9 justify-center rounded-full px-4 ${past === value ? "bg-ink" : "bg-surface"}`}
      style={past === value ? sticker(colors, "sm") : undefined}
    >
      <Text className={`font-bold ${past === value ? "text-surface" : "text-ink"}`}>{label}</Text>
    </Pressable>
  );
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
          {tab(false, t("event.upcoming"), "events-upcoming")}
          {tab(true, t("event.past"), "events-past")}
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
          <EmptyState
            emoji="🗓️"
            title={past ? t("event.emptyPast") : t("event.empty")}
            body={past ? undefined : t("event.emptyBody")}
          />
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
