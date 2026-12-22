import { useInfiniteQuery } from "@tanstack/react-query";
import { emoji, toDate } from "@tokuly/api";
import { emojiKeys, emojiPageParam, shortcode, toCatalogEmoji } from "@tokuly/core/emoji";
import { nextCursor } from "@tokuly/core/query";
import { router, Stack } from "expo-router";
import { BadgeCheck, Plus } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { NS, submissionClient, useSubmitterProfile } from "./data";
import { EmojiImage } from "./emoji-image";
import { OwnerActions, ReviewNote, StateChip } from "./submission-parts";

const { EmojiState } = emoji;
const FILTERS = ["all", "pending", "approved", "rejected", "disabled"] as const;
type Filter = (typeof FILTERS)[number];
const FILTER_STATES: Record<Filter, emoji.EmojiState> = {
  all: EmojiState.UNSPECIFIED,
  pending: EmojiState.PENDING,
  approved: EmojiState.APPROVED,
  rejected: EmojiState.REJECTED,
  disabled: EmojiState.DISABLED,
};

/** `/emoji/submissions`: every emoji the person sent in, where each stands and what the moderators said. */
export function SubmissionsScreen() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [filter, setFilter] = useState<Filter>("all");
  const state = FILTER_STATES[filter];
  const list = useInfiniteQuery({
    queryKey: emojiKeys.submissionList(state),
    queryFn: ({ pageParam }) =>
      submissionClient().listMySubmissions({ state, page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
  const make = () => router.push("/emoji/new-emoji");
  const limited = useMe()?.publicPostingLimited;
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <Stack.Screen
        options={{
          headerRight: () =>
            !limited && (
              <IconButton
                testID="emoji-make"
                look="bar"
                label={t("submit.action")}
                icon={<Plus size={24} color={colors.ink} />}
                onPress={make}
              />
            ),
        }}
      />
      <FlatList
        testID="emoji-submissions"
        data={list.data?.pages.flatMap((page) => page.emojis)}
        keyExtractor={(item) => item.emoji?.id ?? ""}
        contentContainerClassName="gap-3 px-4 pt-4 pb-12"
        onEndReached={() => loadMore(list)}
        ListHeaderComponent={
          <View className="gap-4">
            <Figures />
            <Tabs
              testID="emoji-submissions-tab"
              value={filter}
              onChange={setFilter}
              items={FILTERS.map((value) => ({
                value,
                label: t(value === "all" ? "submissions.all" : `state.${value}`),
              }))}
            />
          </View>
        }
        ListEmptyComponent={
          list.isPending ? (
            <Spinner />
          ) : list.isLoadingError ? (
            <LoadFailed error={list.error} namespace={NS} retry={() => void list.refetch()} />
          ) : (
            <EmptyState
              emoji="🎨"
              title={t(filter === "all" ? "submissions.empty" : "submissions.emptyFiltered")}
              body={
                filter !== "all"
                  ? undefined
                  : t(limited ? "submit.keptBody" : "submissions.emptyBody")
              }
              action={
                filter === "all" && !limited ? (
                  <Button onPress={make}>{t("submit.action")}</Button>
                ) : undefined
              }
            />
          )
        }
        ListFooterComponent={<LoadMore query={list} />}
        renderItem={({ item }) => <SubmissionCard detail={item} />}
      />
    </SafeAreaView>
  );
}

/** How many of theirs are in the catalogue, and how many wait of how many may. */
function Figures() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const limits = useSubmitterProfile().data;
  if (!limits) return null;
  return (
    <View className="flex-row gap-2">
      <Figure label={t("submissions.inCatalog")}>
        <Text className="text-2xl font-black text-ink">{limits.approvedCount}</Text>
      </Figure>
      {limits.trusted ? (
        <Figure label={t("submissions.trusted")}>
          <BadgeCheck size={28} color={colors.success} />
        </Figure>
      ) : (
        <Figure label={t("submissions.waiting")}>
          <Text className="text-2xl font-black text-ink">
            {limits.pendingCount}
            <Text className="text-sm text-ink-soft"> / {limits.maxPending}</Text>
          </Text>
        </Figure>
      )}
    </View>
  );
}

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View accessible className="flex-1 items-center justify-end rounded-2xl bg-surface px-3 py-3">
      {children}
      <Text className="text-center text-xs font-bold text-ink-soft">{label}</Text>
    </View>
  );
}

function SubmissionCard({ detail }: { detail: emoji.EmojiDetail }) {
  const { t, i18n } = useTranslation(NS);
  if (!detail.emoji) return null;
  const entry = toCatalogEmoji(detail.emoji);
  const approved = detail.state === EmojiState.APPROVED;
  const date = toDate(detail.createdAt);
  return (
    <View testID={`submission-${entry.name}`} className="gap-3 rounded-card bg-surface p-4">
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={shortcode(entry.name)}
        onPress={() =>
          router.push({
            pathname: "/emoji/[name]",
            params: { name: approved ? emojiPageParam(entry.name) : entry.id },
          })
        }
        className="flex-row items-center gap-3"
      >
        <View className="size-16 items-center justify-center rounded-2xl bg-surface-2">
          <EmojiImage entry={entry} size={48} reveal />
        </View>
        <View className="min-w-0 flex-1 gap-1">
          <Text numberOfLines={1} className="font-black text-ink">
            {shortcode(entry.name)}
          </Text>
          <View className="flex-row flex-wrap items-center gap-1.5">
            <StateChip state={detail.state} />
            {date && (
              <Text className="text-xs text-ink-soft">
                {date.toLocaleDateString(i18n.language, { month: "short", day: "numeric" })}
              </Text>
            )}
          </View>
        </View>
      </Pressable>
      {detail.reviewNote !== "" && !approved && <ReviewNote note={detail.reviewNote} />}
      {detail.state === EmojiState.PENDING && (
        <Text className="text-sm text-ink-soft">{t("submissions.pendingBody")}</Text>
      )}
      {detail.canEdit && <OwnerActions detail={detail} emojiId={entry.id} name={entry.name} />}
    </View>
  );
}
