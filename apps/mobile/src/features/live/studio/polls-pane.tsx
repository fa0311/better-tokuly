import { live } from "@tokuly/api";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { useTheme } from "#/lib/theme";
import { usePolls } from "../data";
import { PollCard } from "../poll-card";
import { PollSheet } from "../poll-sheet";

/** A stream's polls: the open one, a way to start the next, and the ones before. */
export function PollsPane({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const streamId = stream.summary?.id ?? "";
  const [creating, setCreating] = useState(false);
  const query = usePolls(streamId);
  // What the stream says of its last poll is newer than the list: one just closed is over at once.
  const latest = stream.activePoll;
  const open = latest && !latest.endedAt ? latest : undefined;
  const past = (query.data ?? [])
    .filter((poll) => poll.id !== open?.id)
    .map((poll) => (poll.id === latest?.id ? latest : poll));
  const writable = stream.summary?.status !== live.StreamStatus.ENDED;
  return (
    <ScrollView testID="polls" contentContainerClassName="gap-3 pt-2 pb-12">
      {writable && !open && (
        <View className="px-4">
          <Button
            testID="poll-create"
            icon={<Plus size={16} color={colors["on-brand"]} />}
            onPress={() => setCreating(true)}
          >
            {t("poll.create")}
          </Button>
        </View>
      )}
      {open && <PollCard poll={open} canVote={false} canManage />}
      {past.length > 0 && (
        <Text accessibilityRole="header" className="px-4 pt-2 text-sm font-black text-ink-soft">
          {t("poll.past")}
        </Text>
      )}
      {past.map((poll) => (
        <PollCard key={poll.id} poll={poll} canVote={false} canManage={false} />
      ))}
      {query.isPending ? (
        <Spinner />
      ) : query.isLoadingError ? (
        <LoadFailed
          compact
          testID="polls-error"
          error={query.error}
          namespace="live"
          retry={() => void query.refetch()}
        />
      ) : (
        !open &&
        past.length === 0 && (
          <EmptyState emoji="📊" title={t("poll.emptyTitle")} body={t("poll.emptyBody")} />
        )
      )}
      {creating && writable && <PollSheet streamId={streamId} onClose={() => setCreating(false)} />}
    </ScrollView>
  );
}
