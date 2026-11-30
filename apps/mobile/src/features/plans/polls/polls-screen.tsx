import type { plans } from "@tokuly/api";
import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, Page, Spinner } from "#/components/page";
import { useNow } from "#/features/map/clock";
import { sticker, useTheme } from "#/lib/theme";
import { Chip } from "../parts";
import { usePollList } from "./data";
import { statusKey } from "./model";

const STATUS_BOX = { open: "bg-lime", closed: "bg-surface-2", finalized: "bg-sun" } as const;

/** The viewer's date polls, open ones first, and a new one. */
export function PollsScreen() {
  const { t } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const { polls, paging } = usePollList();
  return (
    <Page testID="polls">
      <Button
        testID="polls-new"
        size="lg"
        block
        icon={<Plus size={20} color={colors["on-brand"]} />}
        onPress={() => router.push("/plans/polls/new")}
      >
        {t("poll.new")}
      </Button>
      {paging.isPending ? (
        <Spinner />
      ) : polls && polls.length > 0 ? (
        <View className="gap-3">
          {polls.map((poll) => (
            <PollCard key={poll.id} poll={poll} />
          ))}
          {paging.hasNextPage && (
            <Button
              variant="ghost"
              loading={paging.isFetchingNextPage}
              onPress={() => void paging.fetchNextPage()}
            >
              {t("mobile:plans.more")}
            </Button>
          )}
        </View>
      ) : (
        <EmptyState emoji="🗳️" title={t("poll.empty")} body={t("poll.emptyBody")} />
      )}
    </Page>
  );
}

function PollCard({ poll }: { poll: plans.Poll }) {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const now = useNow();
  const status = statusKey(poll, now);
  return (
    <Pressable
      testID={`poll-card-${poll.id}`}
      accessibilityRole="button"
      onPress={() => router.push(`/plans/polls/${poll.id}`)}
      className="gap-1.5 rounded-card bg-surface p-4 active:opacity-80"
      style={sticker(colors, "sm")}
    >
      <View className="flex-row items-center gap-2">
        <Chip label={t(`poll.status.${status}`)} box={STATUS_BOX[status]} />
        {status === "open" && !poll.answeredByMe && (
          <Chip label={t("poll.needsAnswer")} box="bg-pink" />
        )}
      </View>
      <Text numberOfLines={2} className="text-lg font-black text-ink">
        {poll.title}
      </Text>
      <Text className="text-xs font-bold text-ink-soft">
        {t("poll.cardMeta", {
          slots: poll.slots.length,
          answered: poll.answeredCount,
          total: poll.participantCount,
        })}
      </Text>
    </Pressable>
  );
}
