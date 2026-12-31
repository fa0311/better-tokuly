import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { identity, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { nextCursor } from "@tokuly/core/query";
import { isSuspiciousEvent, securityEventEmoji } from "@tokuly/core/session";
import { router } from "expo-router";
import { ScrollText } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Held } from "#/components/held";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import {
  EmptyState,
  ListSkeleton,
  NotRead,
  notRead,
  Row,
  Section,
  Skeleton,
} from "#/components/page";
import { api } from "#/lib/api";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { securityKeys } from "./security-keys";

const accountService = () => api().service(identity.AccountService);

function EventRow({ event }: { event: identity.SecurityEvent }) {
  const { t, i18n } = useTranslation("settings");
  const at = toDate(event.createdAt);
  const where = [event.deviceName, event.location || event.ip].filter(Boolean).join(" · ");
  return (
    <View
      testID="security-event"
      className="flex-row gap-3 border-b border-line bg-surface px-4 py-3"
    >
      <View
        className={`size-10 items-center justify-center rounded-xl ${isSuspiciousEvent(event.type) ? "bg-sun" : "bg-surface-2"}`}
      >
        <Text className="text-xl" accessibilityElementsHidden importantForAccessibility="no">
          {securityEventEmoji(event.type)}
        </Text>
      </View>
      <View className="min-w-0 flex-1">
        {/* Kinds added on the server later show their code until they get a translation. */}
        <Text className="font-bold text-ink">
          {t(`security.log.types.${event.type}`, { defaultValue: event.type })}
        </Text>
        {where !== "" && <Text className="text-sm text-ink-soft">{where}</Text>}
        {at && (
          <Text className="text-xs font-bold text-ink-faint">
            {formatDate(i18n.language, at, "dateTime")}
          </Text>
        )}
      </View>
    </View>
  );
}

/** The latest few events, on the security screen, and the way to all of them. */
export function RecentSecurityEvents() {
  const { t } = useTranslation("settings");
  const { colors } = useTheme();
  const recent = useQuery({
    queryKey: [...securityKeys.events, "recent"],
    queryFn: () => accountService().listSecurityEvents({ page: { limit: 3 } }),
  });
  return (
    <Section title={t("security.log.title")} lead={t("security.log.lead")}>
      {notRead(recent) ? (
        <NotRead
          query={recent}
          loading={
            <Held>
              <Skeleton className="m-4 h-14" />
            </Held>
          }
          compact
          testID="security-events-failed"
          namespace="settings"
        />
      ) : (
        recent.data?.events.map((event) => <EventRow key={event.id} event={event} />)
      )}
      <Row
        testID="security-log"
        leading={<ScrollText size={20} color={colors.ink} />}
        title={t("security.log.all")}
        onPress={() => router.push("/settings/security-log")}
      />
    </Section>
  );
}

/** `/settings/security/log`: everything that happened to the account's sign-in, newest first. */
export function SecurityLogScreen() {
  const { t } = useTranslation("settings");
  const log = useInfiniteQuery({
    queryKey: [...securityKeys.events, "all"],
    queryFn: ({ pageParam }) =>
      accountService().listSecurityEvents({ page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
  const refresh = usePullRefresh(() => log.refetch());
  return (
    <View className="flex-1 bg-bg">
      <FlashList
        testID="security-log-screen"
        data={log.data?.pages.flatMap((page) => page.events) ?? []}
        keyExtractor={(event) => event.id}
        renderItem={({ item }) => <EventRow event={item} />}
        contentContainerStyle={{ paddingBottom: 48 }}
        {...refresh}
        onEndReached={() => loadMore(log)}
        ListHeaderComponent={
          <Text className="px-5 py-3 text-sm text-ink-soft">{t("security.log.lead")}</Text>
        }
        ListEmptyComponent={
          notRead(log) ? (
            <NotRead
              query={log}
              loading={<ListSkeleton rows={6} />}
              testID="security-log-failed"
              namespace="settings"
            />
          ) : (
            <EmptyState emoji="🧾" title={t("security.log.empty")} />
          )
        }
        ListFooterComponent={
          log.data?.pages[0]?.events.length ? <LoadMore query={log} showEnd /> : null
        }
      />
    </View>
  );
}
