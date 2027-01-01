import { useInfiniteQuery } from "@tanstack/react-query";
import { emoji, toDate } from "@tokuly/api";
import { emojiKeys, emojiPageParam, shortcode, toCatalogEmoji } from "@tokuly/core/emoji";
import { formatDate } from "@tokuly/core/format";
import { nextCursor } from "@tokuly/core/query";
import { router } from "expo-router";
import { BadgeCheck } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { StatTile, StatTiles } from "#/components/facts";
import { FillsDown, HeldBack, HeldScope, useHeld } from "#/components/held";
import { LoadMore, loadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { EmptyState, NotRead, Spinner } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { FlatList } from "#/components/scroll-view";
import { Nothing } from "#/features/create/nothing";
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
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <NewButton testID="emoji-make" onPress={make}>
        {t("submit.action")}
      </NewButton>
      <HeldScope>
        <FlatList
          testID="emoji-submissions"
          data={list.data?.pages.flatMap((page) => page.emojis)}
          keyExtractor={(item) => item.emoji?.id ?? ""}
          contentContainerClassName="gap-3 px-4 pt-4 pb-12"
          onEndReached={() => loadMore(list)}
          ListHeaderComponent={
            <View className="gap-4">
              <FillsDown>
                <Figures />
                <ChoiceChips
                  label={t("common:choose.show")}
                  testID="emoji-submissions-tab"
                  value={filter}
                  onChange={setFilter}
                  options={FILTERS.map((value) => ({
                    value,
                    label: t(value === "all" ? "submissions.all" : `state.${value}`),
                  }))}
                />
              </FillsDown>
            </View>
          }
          ListEmptyComponent={
            <HeldBack>
              {list.isPending ? (
                <Spinner />
              ) : list.isLoadingError ? (
                <NotRead query={list} loading={null} namespace={NS} />
              ) : filter !== "all" ? (
                <EmptyState emoji="🎨" title={t("submissions.emptyFiltered")} />
              ) : (
                <Nothing of="emojiSubmissions" />
              )}
            </HeldBack>
          }
          ListFooterComponent={<LoadMore query={list} />}
          renderItem={({ item }) => (
            <HeldBack>
              <SubmissionCard detail={item} />
            </HeldBack>
          )}
        />
      </HeldScope>
    </SafeAreaView>
  );
}

/** How many of theirs are in the catalogue, and how many wait of how many may. */
function Figures() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const profile = useSubmitterProfile();
  useHeld(profile);
  const limits = profile.data;
  if (!limits) return null;
  return (
    <StatTiles>
      <StatTile label={t("submissions.inCatalog")} value={limits.approvedCount} />
      {limits.trusted ? (
        <StatTile
          label={t("submissions.trusted")}
          value={<BadgeCheck size={28} color={colors["word-success"]} />}
        />
      ) : (
        <StatTile
          label={t("submissions.waiting")}
          value={`${limits.pendingCount} / ${limits.maxPending}`}
        />
      )}
    </StatTiles>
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
                {formatDate(i18n.language, date, "day")}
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
